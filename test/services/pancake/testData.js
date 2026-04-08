export const TEST_PAGE = {
  id: "358446067363279",
  name: "OPENDB_PAGE"
};

export const PANCAKE_TEST_CASES = [
  // {
  //   name: "Hội thoại Đầy đủ (Conversations + Ads)",
  //   taskType: "PANCAKE_REPORT",
  //   params: {
  //     templateName: "Hội thoại Đầy đủ (Conversations + Ads)",
  //     pageIds: [TEST_PAGE.id],
  //     pageNames: [TEST_PAGE.name],
  //     startDate: "2026-03-01",
  //     endDate: "2026-03-10",
  //     selectedFields: [
  //       "Page ID", "Page Name", "Conversation ID", "Type", "Thread Key", "Page UID", "Snippet", "Unread", "Is Read", "Tags",
  //       "Last Message Text", "Last Message Sender", "Last Message Time", "Inserted At", "Updated At", "Customer IDs", "Customer Names", "Customer FB IDs", "Has Phone", "PSID",
  //       "Ad Clicks", "Is Banned", "Assignee Names", "Assignee IDs", "Recent Seen Users", "Recent Phone Numbers"]
  //   },
  // },
  // {
  //   name: "Chiến dịch Quảng cáo",
  //   taskType: "PANCAKE_REPORT",
  //   params: {
  //     templateName: "Chiến dịch Quảng cáo",
  //     pageIds: [TEST_PAGE.id],
  //     pageNames: [TEST_PAGE.name],
  //     startDate: "2026-03-01",
  //     endDate: "2026-03-10",
  //     selectedFields: [
  //       "Page ID", "Page Name", "Account ID", "Ad ID", "Adset ID", "Budget Remaining", "Daily Budget", "Currency", "Status"]
  //   },
  // },
  // {
  //   name: "Khách hàng",
  //   taskType: "PANCAKE_REPORT",
  //   params: {
  //     templateName: "Khách hàng",
  //     pageIds: [TEST_PAGE.id],
  //     pageNames: [TEST_PAGE.name],
  //     startDate: "2026-03-01",
  //     endDate: "2026-03-10",
  //     selectedFields: [
  //       "Page ID", "Page Name", "PSID", "Page Customer ID", "Customer ID", "Customer Name", "Phone Numbers", "Gender", "Birthday", "Lives In",
  //       "Can Inbox", "Thread ID", "Conversation Link", "Latest Note", "Note Creator", "Order ID in Note", "Inserted At", "Updated At"]
  //   },
  // },
  // {
  //   name: "Thống kê Nhân viên",
  //   taskType: "PANCAKE_REPORT",
  //   params: {
  //     templateName: "Thống kê Nhân viên",
  //     pageIds: [TEST_PAGE.id],
  //     pageNames: [TEST_PAGE.name],
  //     startDate: "2026-03-01",
  //     endDate: "2026-03-10",
  //     selectedFields: [
  //       "Page ID", "Page Name", "User Name", "User FB ID", "Inbox Count", "Comment Count", "Unique Inbox Count", "Unique Comment Count", "Phone Number Count", "Private Reply Count",
  //       "Avg Response Time (ms)", "Hour"
  //     ]
  //   },
  // },
  // {
  //   name: "Thống kê Page",
  //   taskType: "PANCAKE_REPORT",
  //   params: {
  //     templateName: "Thống kê Page",
  //     pageIds: [TEST_PAGE.id],
  //     pageNames: [TEST_PAGE.name],
  //     startDate: "2026-03-01",
  //     endDate: "2026-03-10",
  //     selectedFields: [
  //       "Page ID", "Page Name", "Hour", "New Inbox Count", "Page Inbox Count", "Customer Inbox Count", "Inbox Interactive Count", "Page Comment Count", "Customer Comment Count", "New Customer Count",
  //       "Phone Number Count", "Unique Phone Number Count", "Website Unique Referral", "Website Guest Referral"
  //     ]
  //   },
  // },
  // {
  //   name: "Hội thoại từ Quảng cáo",
  //   taskType: "PANCAKE_REPORT",
  //   params: {
  //     sendEmail: false,
  //     templateName: "Hội thoại từ Quảng cáo",
  //     pageIds: [TEST_PAGE.id],
  //     pageNames: [TEST_PAGE.name],
  //     startDate: "2026-03-01",
  //     endDate: "2026-03-10",
  //     selectedFields: [
  //       "Page ID", "Page Name", "Conversation ID", "Thread Key", "PSID", "Customer Name", "Customer FB ID", "Customer ID", "Ad Clicks", "Is Banned",
  //       "Assignee Names", "Assignee IDs", "Recent Seen Users", "Recent Phone Numbers", "Tags", "Inserted At", "Updated At"

  //     ]
  //   },
  // },
  {
    name: "Mẫu Quảng cáo",
    taskType: "PANCAKE_REPORT",
    params: {
      sendEmail: false,
      templateName: "Mẫu Quảng cáo",
      pageIds: [TEST_PAGE.id],
      pageNames: [TEST_PAGE.name],
      startDate: "2026-03-01",
      endDate: "2026-04-08",
      selectedFields: [
        "Page ID", "Page Name", "Ad Name", "Ad ID", "Status", "Currency", "Reach", "Impressions", "Spend"
      ]
    },
  },
  // {
  //   name: "Tương tác Khách hàng",
  //   taskType: "PANCAKE_REPORT",
  //   params: {
  //     sendEmail: false,
  //     templateName: "Tương tác Khách hàng",
  //     pageIds: [TEST_PAGE.id],
  //     pageNames: [TEST_PAGE.name],
  //     startDate: "2026-03-01",
  //     endDate: "2026-03-10",
  //     selectedFields: [
  //       "Page ID", "Page Name", "Hour", "Inbox", "Comment", "Total", "New Customer", "New Customer From Inbox", "New Customer Replied", "Customer Engagement New Inbox"
  //     ]
  //   },
  // },
  // {
  //   name: "Thống kê Tag",
  //   taskType: "PANCAKE_REPORT",
  //   params: {
  //     sendEmail: false,
  //     templateName: "Thống kê Tag",
  //     pageIds: [TEST_PAGE.id],
  //     pageNames: [TEST_PAGE.name],
  //     startDate: "2025-03-01",
  //     endDate: "2026-03-10",
  //     selectedFields: [
  //       "Page ID", "Page Name", "Date", "Tag ID", "Tag Name", "Tag Color", "Count"
  //     ]
  //   },
  // },
  // {
  //   name: "Bài viết",
  //   taskType: "PANCAKE_REPORT",
  //   params: {
  //     sendEmail: false,
  //     templateName: "Bài viết",
  //     pageIds: [TEST_PAGE.id],
  //     pageNames: [TEST_PAGE.name],
  //     startDate: "2026-03-01",
  //     endDate: "2026-03-10",
  //     selectedFields: [
  //       "Page ID", "Page Name", "Post ID", "Post Type", "Message", "From ID", "From Name",
  //       "Comment Count", "Phone Number Count", "Like Count", "Love Count", "Haha Count", "Wow Count", "Sad Count", "Angry Count", "Care Count", "Inserted At"
  //     ]
  //   },
  // },
  // {
  //   name: "Danh sách Tag",
  //   taskType: "PANCAKE_REPORT",
  //   params: {
  //     sendEmail: false,
  //     templateName: "Danh sách Tag",
  //     pageIds: [TEST_PAGE.id],
  //     pageNames: [TEST_PAGE.name],
  //     startDate: "2024-03-01",
  //     endDate: "2024-03-10",
  //     selectedFields: [
  //       "Page ID", "Page Name", "Tag ID", "Tag Text", "Tag Color", "Tag Lighten Color"
  //     ]
  //   },
  // },
];

export const TEST_USER = {
  username: "pan_tester",
  email: "pan_tester@opendb.com",
  password: "password123",
  settings: {
    "PANCAKE_USER_TOKEN": process.env.PANCAKE_USER_TOKEN,
    "SAVED_LICENSE_KEY": "VALID-LICENSE"
  }
};
