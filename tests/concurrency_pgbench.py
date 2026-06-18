"""
Concurrent booking stress test for finalize_booking_locked RPC.
Run against staging: python tests/concurrency_pgbench.py

Expected: exactly 1 success, 9 failures when 10 workers compete for 1 seat.
Requires: psycopg2, DATABASE_URL env var pointing to staging Supabase.
"""
import os
import uuid
import concurrent.futures
import psycopg2

DATABASE_URL = os.environ.get("DATABASE_URL")
WORKERS = 10

def attempt_booking(cab_id: str) -> tuple[bool, str]:
    conn = psycopg2.connect(DATABASE_URL)
    conn.autocommit = True
    cur = conn.cursor()
    booking_id = str(uuid.uuid4())
    try:
        cur.execute(
            "SELECT finalize_booking_locked(%s, %s::uuid[], %s::uuid[])",
            (booking_id, [cab_id], []),
        )
        result = cur.fetchone()[0]
        success = result.get("success", False)
        return success, result.get("error", "ok")
    except Exception as e:
        return False, str(e)
    finally:
        cur.close()
        conn.close()

def main():
    if not DATABASE_URL:
        print("Set DATABASE_URL to staging Supabase connection string")
        return

    conn = psycopg2.connect(DATABASE_URL)
    conn.autocommit = True
    cur = conn.cursor()
    cur.execute("INSERT INTO cab_availability (available_seats) VALUES (1) RETURNING availability_id")
    cab_id = str(cur.fetchone()[0])
    cur.close()
    conn.close()

    print(f"Test cab_availability: {cab_id} (1 seat)")

    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futures = [pool.submit(attempt_booking, cab_id) for _ in range(WORKERS)]
        results = [f.result() for f in concurrent.futures.as_completed(futures)]

    successes = sum(1 for ok, _ in results if ok)
    failures = sum(1 for ok, _ in results if not ok)
    print(f"Successes: {successes} (expected 1)")
    print(f"Failures:  {failures} (expected 9)")

    conn = psycopg2.connect(DATABASE_URL)
    conn.autocommit = True
    cur = conn.cursor()
    cur.execute("SELECT available_seats FROM cab_availability WHERE availability_id = %s", (cab_id,))
    final = cur.fetchone()[0]
    cur.execute("DELETE FROM cab_availability WHERE availability_id = %s", (cab_id,))
    cur.close()
    conn.close()

    print(f"Final seats: {final} (expected 0)")
    assert successes == 1, f"Expected 1 success, got {successes}"
    assert failures == 9, f"Expected 9 failures, got {failures}"
    assert final == 0, f"Expected 0 seats, got {final}"
    print("=== PASSED ===")

if __name__ == "__main__":
    main()
