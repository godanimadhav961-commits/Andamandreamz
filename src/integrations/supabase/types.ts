export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      islands: {
        Row: {
          island_id: string
          name: string
          code: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          island_id?: string
          name: string
          code: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          island_id?: string
          name?: string
          code?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      routes: {
        Row: {
          route_id: string
          origin_island_id: string
          destination_island_id: string
          transfer_type: string
          estimated_duration_minutes: number
          distance_km: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          route_id?: string
          origin_island_id: string
          destination_island_id: string
          transfer_type: string
          estimated_duration_minutes: number
          distance_km?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          route_id?: string
          origin_island_id?: string
          destination_island_id?: string
          transfer_type?: string
          estimated_duration_minutes?: number
          distance_km?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "routes_origin_island_id_fkey"
            columns: ["origin_island_id"]
            isOneToOne: false
            referencedRelation: "islands"
            referencedColumns: ["island_id"]
          },
          {
            foreignKeyName: "routes_destination_island_id_fkey"
            columns: ["destination_island_id"]
            isOneToOne: false
            referencedRelation: "islands"
            referencedColumns: ["island_id"]
          }
        ]
      }
      ferry_services: {
        Row: {
          ferry_service_id: string
          operator_name: string
          vessel_name: string
          capacity_seats: number
          created_at: string
          updated_at: string
        }
        Insert: {
          ferry_service_id?: string
          operator_name: string
          vessel_name: string
          capacity_seats: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          ferry_service_id?: string
          operator_name?: string
          vessel_name?: string
          capacity_seats?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      ferry_schedules: {
        Row: {
          ferry_schedule_id: string
          ferry_service_id: string
          route_id: string
          departure_time: string
          arrival_time: string
          price_premium: number
          price_deluxe: number
          price_royal: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          ferry_schedule_id?: string
          ferry_service_id: string
          route_id: string
          departure_time: string
          arrival_time: string
          price_premium: number
          price_deluxe: number
          price_royal: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          ferry_schedule_id?: string
          ferry_service_id?: string
          route_id?: string
          departure_time?: string
          arrival_time?: string
          price_premium?: number
          price_deluxe?: number
          price_royal?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ferry_schedules_ferry_service_id_fkey"
            columns: ["ferry_service_id"]
            isOneToOne: false
            referencedRelation: "ferry_services"
            referencedColumns: ["ferry_service_id"]
          },
          {
            foreignKeyName: "ferry_schedules_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "routes"
            referencedColumns: ["route_id"]
          }
        ]
      }
      hotels: {
        Row: {
          hotel_id: string
          name: string
          island_id: string
          star_rating: number
          description: string | null
          image_url: string | null
          base_price_per_night: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          hotel_id?: string
          name: string
          island_id: string
          star_rating: number
          description?: string | null
          image_url?: string | null
          base_price_per_night: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          hotel_id?: string
          name?: string
          island_id?: string
          star_rating?: number
          description?: string | null
          image_url?: string | null
          base_price_per_night?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hotels_island_id_fkey"
            columns: ["island_id"]
            isOneToOne: false
            referencedRelation: "islands"
            referencedColumns: ["island_id"]
          }
        ]
      }
      hotel_checkin_slots: {
        Row: {
          slot_id: string
          hotel_id: string
          date: string
          total_rooms: number
          available_rooms: number
          created_at: string
          updated_at: string
        }
        Insert: {
          slot_id?: string
          hotel_id: string
          date: string
          total_rooms: number
          available_rooms: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          slot_id?: string
          hotel_id?: string
          date?: string
          total_rooms?: number
          available_rooms?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hotel_checkin_slots_hotel_id_fkey"
            columns: ["hotel_id"]
            isOneToOne: false
            referencedRelation: "hotels"
            referencedColumns: ["hotel_id"]
          }
        ]
      }
      cabs: {
        Row: {
          cab_id: string
          operator_name: string
          driver_name: string | null
          driver_phone: string | null
          vehicle_type: string
          capacity_seats: number
          island_id: string
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          cab_id?: string
          operator_name: string
          driver_name?: string | null
          driver_phone?: string | null
          vehicle_type: string
          capacity_seats: number
          island_id: string
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          cab_id?: string
          operator_name?: string
          driver_name?: string | null
          driver_phone?: string | null
          vehicle_type?: string
          capacity_seats?: number
          island_id?: string
          status?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cabs_island_id_fkey"
            columns: ["island_id"]
            isOneToOne: false
            referencedRelation: "islands"
            referencedColumns: ["island_id"]
          }
        ]
      }
      cab_availability: {
        Row: {
          availability_id: string
          cab_id: string
          date: string
          start_time: string
          end_time: string
          status: string
          booking_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          availability_id?: string
          cab_id: string
          date: string
          start_time: string
          end_time: string
          status?: string
          booking_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          availability_id?: string
          cab_id?: string
          date?: string
          start_time?: string
          end_time?: string
          status?: string
          booking_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cab_availability_cab_id_fkey"
            columns: ["cab_id"]
            isOneToOne: false
            referencedRelation: "cabs"
            referencedColumns: ["cab_id"]
          },
          {
            foreignKeyName: "cab_availability_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["booking_id"]
          }
        ]
      }
      trip_itineraries: {
        Row: {
          itinerary_id: string
          booking_id: string | null
          lead_id: string | null
          start_date: string
          end_date: string
          traveler_count: number
          hotel_tier: string
          status: string
          total_price: number
          created_at: string
          updated_at: string
        }
        Insert: {
          itinerary_id?: string
          booking_id?: string | null
          lead_id?: string | null
          start_date: string
          end_date: string
          traveler_count: number
          hotel_tier: string
          status?: string
          total_price?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          itinerary_id?: string
          booking_id?: string | null
          lead_id?: string | null
          start_date?: string
          end_date?: string
          traveler_count?: number
          hotel_tier?: string
          status?: string
          total_price?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_itineraries_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["booking_id"]
          },
          {
            foreignKeyName: "trip_itineraries_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["lead_id"]
          }
        ]
      }
      itinerary_segments: {
        Row: {
          segment_id: string
          itinerary_id: string
          segment_type: string
          origin_island_id: string | null
          destination_island_id: string | null
          start_time: string
          end_time: string
          details: Json
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          segment_id?: string
          itinerary_id: string
          segment_type: string
          origin_island_id?: string | null
          destination_island_id?: string | null
          start_time: string
          end_time: string
          details?: Json
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          segment_id?: string
          itinerary_id?: string
          segment_type?: string
          origin_island_id?: string | null
          destination_island_id?: string | null
          start_time?: string
          end_time?: string
          details?: Json
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "itinerary_segments_itinerary_id_fkey"
            columns: ["itinerary_id"]
            isOneToOne: false
            referencedRelation: "trip_itineraries"
            referencedColumns: ["itinerary_id"]
          },
          {
            foreignKeyName: "itinerary_segments_origin_island_id_fkey"
            columns: ["origin_island_id"]
            isOneToOne: false
            referencedRelation: "islands"
            referencedColumns: ["island_id"]
          },
          {
            foreignKeyName: "itinerary_segments_destination_island_id_fkey"
            columns: ["destination_island_id"]
            isOneToOne: false
            referencedRelation: "islands"
            referencedColumns: ["island_id"]
          }
        ]
      }
      inventory_reservations: {
        Row: {
          reservation_id: string
          booking_id: string | null
          itinerary_segment_id: string | null
          resource_type: string
          resource_id: string
          reservation_date: string
          status: string
          hold_expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          reservation_id?: string
          booking_id?: string | null
          itinerary_segment_id?: string | null
          resource_type: string
          resource_id: string
          reservation_date: string
          status?: string
          hold_expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          reservation_id?: string
          booking_id?: string | null
          itinerary_segment_id?: string | null
          resource_type?: string
          resource_id?: string
          reservation_date?: string
          status?: string
          hold_expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_reservations_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["booking_id"]
          },
          {
            foreignKeyName: "inventory_reservations_itinerary_segment_id_fkey"
            columns: ["itinerary_segment_id"]
            isOneToOne: false
            referencedRelation: "itinerary_segments"
            referencedColumns: ["segment_id"]
          }
        ]
      }
      schedule_overrides: {
        Row: {
          override_id: string
          resource_type: string
          resource_id: string
          override_date: string
          start_time_override: string
          end_time_override: string
          reason: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          override_id?: string
          resource_type: string
          resource_id: string
          override_date: string
          start_time_override: string
          end_time_override: string
          reason?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          override_id?: string
          resource_type?: string
          resource_id?: string
          override_date?: string
          start_time_override?: string
          end_time_override?: string
          reason?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      traveler_alerts: {
        Row: {
          alert_id: string
          booking_id: string | null
          itinerary_segment_id: string | null
          alert_type: string
          message: string
          severity: string
          is_read: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          alert_id?: string
          booking_id?: string | null
          itinerary_segment_id?: string | null
          alert_type: string
          message: string
          severity: string
          is_read?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          alert_id?: string
          booking_id?: string | null
          itinerary_segment_id?: string | null
          alert_type?: string
          message?: string
          severity?: string
          is_read?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "traveler_alerts_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["booking_id"]
          },
          {
            foreignKeyName: "traveler_alerts_itinerary_segment_id_fkey"
            columns: ["itinerary_segment_id"]
            isOneToOne: false
            referencedRelation: "itinerary_segments"
            referencedColumns: ["segment_id"]
          }
        ]
      }
      upsell_offers: {
        Row: {
          offer_id: string
          offer_name: string
          description: string | null
          price: number
          category: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          offer_id?: string
          offer_name: string
          description?: string | null
          price: number
          category: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          offer_id?: string
          offer_name?: string
          description?: string | null
          price?: number
          category?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      booking_upsells: {
        Row: {
          booking_upsell_id: string
          booking_id: string
          offer_id: string
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          booking_upsell_id?: string
          booking_id: string
          offer_id: string
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          booking_upsell_id?: string
          booking_id?: string
          offer_id?: string
          status?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_upsells_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["booking_id"]
          },
          {
            foreignKeyName: "booking_upsells_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "upsell_offers"
            referencedColumns: ["offer_id"]
          }
        ]
      }
      provider_payment_events: {
        Row: {
          event_id: string
          booking_id: string
          gateway: string
          provider_event_id: string
          event_type: string
          payload: Json
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          event_id?: string
          booking_id: string
          gateway: string
          provider_event_id: string
          event_type: string
          payload?: Json
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          event_id?: string
          booking_id?: string
          gateway?: string
          provider_event_id?: string
          event_type?: string
          payload?: Json
          status?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_payment_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["booking_id"]
          }
        ]
      }
      admin_settings: {
        Row: {
          admin_email: string | null
          created_at: string
          email_templates: Json
          id: string
          notify_new_bookings: boolean
          send_booking_confirmation: boolean
          send_payment_reminder: boolean
          send_pretrip_itinerary: boolean
          send_review_request: boolean
          updated_at: string
        }
        Insert: {
          admin_email?: string | null
          created_at?: string
          email_templates?: Json
          id?: string
          notify_new_bookings?: boolean
          send_booking_confirmation?: boolean
          send_payment_reminder?: boolean
          send_pretrip_itinerary?: boolean
          send_review_request?: boolean
          updated_at?: string
        }
        Update: {
          admin_email?: string | null
          created_at?: string
          email_templates?: Json
          id?: string
          notify_new_bookings?: boolean
          send_booking_confirmation?: boolean
          send_payment_reminder?: boolean
          send_pretrip_itinerary?: boolean
          send_review_request?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          admin_notes: string | null
          balance_due: number
          booking_id: string
          booking_status: string
          check_in_date: string
          check_out_date: string
          created_at: string
          deposit_paid_amount: number
          email_confirmation_sent_at: string | null
          guest_email: string
          guest_name: string
          guest_phone: string
          itinerary_sent_at: string | null
          notes: string | null
          package_id: string | null
          payment_status: string
          reminder_sent_at: string | null
          review_requested_at: string | null
          special_requests: string | null
          stripe_payment_intent_id: string | null
          total_price: number
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          balance_due: number
          booking_id?: string
          booking_status?: string
          check_in_date: string
          check_out_date: string
          created_at?: string
          deposit_paid_amount?: number
          email_confirmation_sent_at?: string | null
          guest_email: string
          guest_name: string
          guest_phone: string
          itinerary_sent_at?: string | null
          notes?: string | null
          package_id?: string | null
          payment_status?: string
          reminder_sent_at?: string | null
          review_requested_at?: string | null
          special_requests?: string | null
          stripe_payment_intent_id?: string | null
          total_price: number
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          balance_due?: number
          booking_id?: string
          booking_status?: string
          check_in_date?: string
          check_out_date?: string
          created_at?: string
          deposit_paid_amount?: number
          email_confirmation_sent_at?: string | null
          guest_email?: string
          guest_name?: string
          guest_phone?: string
          itinerary_sent_at?: string | null
          notes?: string | null
          package_id?: string
          payment_status?: string
          reminder_sent_at?: string | null
          review_requested_at?: string | null
          special_requests?: string | null
          stripe_payment_intent_id?: string | null
          total_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["package_id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount: number
          booking_id: string
          created_at: string
          currency: string
          due_date: string | null
          invoice_id: string
          memo: string | null
          status: string
          stripe_payment_link_id: string | null
          stripe_payment_link_url: string | null
          updated_at: string
        }
        Insert: {
          amount: number
          booking_id: string
          created_at?: string
          currency?: string
          due_date?: string | null
          invoice_id?: string
          memo?: string | null
          status?: string
          stripe_payment_link_id?: string | null
          stripe_payment_link_url?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          booking_id?: string
          created_at?: string
          currency?: string
          due_date?: string | null
          invoice_id?: string
          memo?: string | null
          status?: string
          stripe_payment_link_id?: string | null
          stripe_payment_link_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["booking_id"]
          },
        ]
      }
      leads: {
        Row: {
          conversation: Json
          created_at: string
          detected_budget: number | null
          email: string
          island_interest: string[]
          last_message_at: string
          lead_id: string
          name: string | null
          notes: string | null
          phone: string | null
          source: string
          status: string
          updated_at: string
          vibe: string[]
        }
        Insert: {
          conversation?: Json
          created_at?: string
          detected_budget?: number | null
          email: string
          island_interest?: string[]
          last_message_at?: string
          lead_id?: string
          name?: string | null
          notes?: string | null
          phone?: string | null
          source?: string
          status?: string
          updated_at?: string
          vibe?: string[]
        }
        Update: {
          conversation?: Json
          created_at?: string
          detected_budget?: number | null
          email?: string
          island_interest?: string[]
          last_message_at?: string
          lead_id?: string
          name?: string | null
          notes?: string | null
          phone?: string | null
          source?: string
          status?: string
          updated_at?: string
          vibe?: string[]
        }
        Relationships: []
      }
      packages: {
        Row: {
          available_dates_end: string | null
          available_dates_start: string | null
          created_at: string
          deposit_percentage: number
          description: string | null
          duration_days: number
          highlights: string[] | null
          image_url: string | null
          included_activities: string[] | null
          is_active: boolean
          max_capacity: number | null
          package_id: string
          package_name: string
          price: number
          tags: string[]
          updated_at: string
        }
        Insert: {
          available_dates_end?: string | null
          available_dates_start?: string | null
          created_at?: string
          deposit_percentage?: number
          description?: string | null
          duration_days: number
          highlights?: string[] | null
          image_url?: string | null
          included_activities?: string[] | null
          is_active?: boolean
          max_capacity?: number | null
          package_id?: string
          package_name: string
          price: number
          tags?: string[]
          updated_at?: string
        }
        Update: {
          available_dates_end?: string | null
          available_dates_start?: string | null
          created_at?: string
          deposit_percentage?: number
          description?: string | null
          duration_days?: number
          highlights?: string[] | null
          image_url?: string | null
          included_activities?: string[] | null
          is_active?: boolean
          max_capacity?: number | null
          package_id?: string
          package_name?: string
          price?: number
          tags?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          booking_id: string
          created_at: string
          currency: string
          payment_method: string | null
          status: string
          stripe_transaction_id: string | null
          transaction_id: string
          updated_at: string
        }
        Insert: {
          amount: number
          booking_id: string
          created_at?: string
          currency?: string
          payment_method?: string | null
          status?: string
          stripe_transaction_id?: string | null
          transaction_id?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          booking_id?: string
          created_at?: string
          currency?: string
          payment_method?: string | null
          status?: string
          stripe_transaction_id?: string | null
          transaction_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["booking_id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_inventory_conflicts: {
        Args: {
          p_itinerary_id: string
        }
        Returns: Json
      }
      reserve_trip_inventory: {
        Args: {
          p_itinerary_id: string
          p_booking_id: string
          p_hold_duration_minutes?: number
        }
        Returns: Json
      }
      confirm_trip_inventory: {
        Args: {
          p_booking_id: string
        }
        Returns: Json
      }
      release_trip_inventory: {
        Args: {
          p_booking_id: string
        }
        Returns: Json
      }
      cleanup_expired_holds: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
