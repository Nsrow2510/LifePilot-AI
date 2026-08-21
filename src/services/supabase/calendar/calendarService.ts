import { supabase } from "@/lib/supabase";

export interface CalendarEvent {
  id: string;
  user_id: string;

  title: string;
  description: string | null;

  start_date: string;
  end_date: string;

  all_day: boolean;

  category: string;

  location: string | null;

  color: string;

  reminder: number | null;

  created_at: string;

  updated_at: string;
}

export interface CalendarEvent {
  id: string;
  user_id: string;

  title: string;
  description: string | null;

  start_date: string;
  end_date: string;

  all_day: boolean;

  category: string;

  location: string | null;

  color: string;

  reminder: number | null;

  notification_id: string | null;

  created_at: string;

  updated_at: string;
}

export async function createEvent(
  event: CreateCalendarEvent
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error(
      "Not authenticated"
    );
  }

  const { data, error } =
    await supabase
      .from("calendar_events")
      .insert({
        ...event,
        user_id: user.id,
      })
      .select()
      .single();

  if (error) {
    throw error;
  }

  return data as CalendarEvent;
}

export async function updateNotificationId(
  id: string,
  notificationId: string | null
) {
  const { data, error } =
    await supabase
      .from("calendar_events")
      .update({
        notification_id:
          notificationId,
        updated_at:
          new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

  if (error) {
    throw error;
  }

  return data as CalendarEvent;
}

export async function getEvents() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("calendar_events")
    .select("*")
    .eq("user_id", user.id)
    .order("start_date", {
      ascending: true,
    });

  if (error) throw error;

  return data as CalendarEvent[];
}

export async function getEventsForDay(
  date: string
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const start = `${date}T00:00:00`;

  const end = `${date}T23:59:59`;

  const { data, error } = await supabase
    .from("calendar_events")
    .select("*")
    .eq("user_id", user.id)
    .gte("start_date", start)
    .lte("start_date", end)
    .order("start_date");

  if (error) throw error;

  return data as CalendarEvent[];
}

export async function updateEvent(
  id: string,
  updates: Partial<CreateCalendarEvent>
) {
  const { data, error } = await supabase
    .from("calendar_events")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data as CalendarEvent;
}

export async function deleteEvent(
  id: string
) {
  const { error } = await supabase
    .from("calendar_events")
    .delete()
    .eq("id", id);

  if (error) throw error;
}