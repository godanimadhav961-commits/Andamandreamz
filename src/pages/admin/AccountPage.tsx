import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

export default function AccountPage() {
  const { user, signOut } = useAdminAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [pwOpen, setPwOpen] = useState(false);
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [busy, setBusy] = useState(false);

  function validate(pw: string) {
    if (pw.length < 8) return "Min 8 characters.";
    if (!/[A-Z]/.test(pw)) return "Need 1 uppercase letter.";
    if (!/[0-9]/.test(pw)) return "Need 1 number.";
    return null;
  }

  async function changePassword() {
    const err = validate(newPw);
    if (err) { toast({ title: "Weak password", description: err, variant: "destructive" }); return; }
    if (newPw !== confirmPw) { toast({ title: "Passwords don't match", variant: "destructive" }); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: newPw });
    setBusy(false);
    if (error) { toast({ title: "Failed", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Password updated" });
    setPwOpen(false);
    setNewPw(""); setConfirmPw("");
  }

  async function logoutAll() {
    await supabase.auth.signOut({ scope: "global" });
    await signOut();
    navigate("/admin/login");
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <h1 className="text-2xl font-semibold">Account Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Email</CardTitle>
          <CardDescription>Your sign-in email address.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="font-mono text-sm">{user?.email}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>Change your admin password.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={() => setPwOpen(true)}>Change password</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sessions</CardTitle>
          <CardDescription>Sign out everywhere — last login: {user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString() : "—"}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={logoutAll}>Logout all sessions</Button>
        </CardContent>
      </Card>

      <Dialog open={pwOpen} onOpenChange={setPwOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Change password</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>New password</Label>
              <Input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
              <p className="text-xs text-muted-foreground">Min 8 chars, 1 uppercase, 1 number.</p>
            </div>
            <div className="space-y-2">
              <Label>Confirm password</Label>
              <Input type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPwOpen(false)}>Cancel</Button>
            <Button onClick={changePassword} disabled={busy}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}