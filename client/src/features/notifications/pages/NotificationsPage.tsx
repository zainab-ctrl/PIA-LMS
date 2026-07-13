import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getNotifications, type NotificationItem } from "@/features/notifications/api/notifications.api";
import { useAuth } from "@/hooks/useAuth";

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const loadNotifications = async () => {
      if (!user?.role) return;

      try {
        const data = await getNotifications(user.role);
        setNotifications(data);
      } catch (error) {
        console.error(error);
        setNotifications([]);
      }
    };

    loadNotifications();
  }, [user?.role]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Notifications</h1>
        <p className="text-sm text-slate-600">Stay updated with important alerts and reminders.</p>
      </div>

      <div className="space-y-3">
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <Card key={notification.title} className="bg-emerald-50/60">
              <CardHeader>
                <CardTitle>{notification.title}</CardTitle>
                <CardDescription>{notification.detail}</CardDescription>
              </CardHeader>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="p-6 text-sm text-slate-500">No notifications available right now.</CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}