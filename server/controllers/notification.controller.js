exports.getNotifications = (req, res) => {
  const role = (req.query.role || "EMPLOYEE").toUpperCase();

  const notificationsByRole = {
    ADMIN: [
      {
        id: 1,
        title: "Compliance review pending",
        detail: "Please review the latest compliance report before the weekly meeting.",
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        title: "System update scheduled",
        detail: "Platform maintenance has been scheduled for tonight at 8:00 PM.",
        createdAt: new Date().toISOString(),
      },
    ],
    HR: [
      {
        id: 3,
        title: "Employee onboarding pending",
        detail: "Two new profiles require your review today.",
        createdAt: new Date().toISOString(),
      },
      {
        id: 4,
        title: "Leave approvals pending",
        detail: "Several leave requests are still waiting for your approval.",
        createdAt: new Date().toISOString(),
      },
    ],
    INSTRUCTOR: [
      {
        id: 5,
        title: "New learner submissions",
        detail: "You have pending submissions awaiting review in your assigned courses.",
        createdAt: new Date().toISOString(),
      },
      {
        id: 6,
        title: "Training plan update",
        detail: "A new course work item was published to your assigned classes.",
        createdAt: new Date().toISOString(),
      },
    ],
    EMPLOYEE: [
      {
        id: 7,
        title: "Training reminder",
        detail: "Your assigned safety module is due tomorrow.",
        createdAt: new Date().toISOString(),
      },
      {
        id: 8,
        title: "Assessment available",
        detail: "A new assessment has been published for your team.",
        createdAt: new Date().toISOString(),
      },
    ],
  };

  res.json(notificationsByRole[role] || []);
};
