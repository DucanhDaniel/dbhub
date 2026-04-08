export const PAN_API_V1 = "https://pages.fm/api/v1";
export const PAN_API_PUB_V1 = "https://pages.fm/api/public_api/v1";
export const PAN_API_PUB_V2 = "https://pages.fm/api/public_api/v2";

export const PANCAKE_REPORT_TEMPLATES_STRUCTURE = [
  {
    groupName: "Pancake Chat",
    templates: [
      {
        name: "Hội thoại (Conversations)",
        id: "PAN_CONVERSATIONS",
        config: {
          type: "CONVERSATIONS",
          api_endpoint: "/conversations",
          version: "v2",
          selectable_fields: {
            "Định danh": ["Page ID", "Page Name", "Conversation ID", "Type", "Thread Key", "Page UID"],
            "Trạng thái": ["Snippet", "Unread", "Is Read", "Tags"],
            "Tin nhắn cuối": ["Last Message Text", "Last Message Sender", "Last Message Time"],
            "Thời gian": ["Inserted At", "Updated At"],
            "Khách hàng": ["Customer IDs", "Customer Names", "Customer FB IDs", "Has Phone"]
          }
        }
      },
      {
        name: "Hội thoại (Conversations + Ads)",
        id: "PAN_CONVERSATIONS_ADS_SIMPLE",
        config: {
          type: "CONVERSATIONS_FULL",
          api_endpoint: "/conversations",
          version: "v2",
          selectable_fields: {
            "Định danh": ["Page ID", "Page Name", "Conversation ID", "Type"],
            "Khách hàng": ["Customer IDs", "Customer Names", "Customer FB IDs", "Has Phone", "PSID", "Recent Phone Numbers"],
            "Quảng cáo": ["Ad Clicks"],
            "Thời gian": ["Inserted At", "Updated At"],
            "Trạng thái": ["Tags"]
          }
        }
      },
      {
        name: "Hội thoại Đầy đủ (Conversations + Ads)",
        id: "PAN_CONVERSATIONS_FULL",
        config: {
          type: "CONVERSATIONS_FULL",
          api_endpoint: "/conversations",
          version: "v2",
          selectable_fields: {
            "Định danh": ["Page ID", "Page Name", "Conversation ID", "Type", "Thread Key", "Page UID"],
            "Trạng thái": ["Snippet", "Unread", "Is Read", "Tags"],
            "Tin nhắn cuối": ["Last Message Text", "Last Message Sender", "Last Message Time"],
            "Thời gian": ["Inserted At", "Updated At"],
            "Khách hàng": ["Customer IDs", "Customer Names", "Customer FB IDs", "Has Phone", "PSID"],
            "Quảng cáo": ["Ad Clicks", "Is Banned"],
            "Nhân viên": ["Assignee Names", "Assignee IDs", "Recent Seen Users"],
            "Liên hệ": ["Recent Phone Numbers"]
          }
        }
      },
      {
        name: "Khách hàng",
        id: "PAN_CUSTOMERS",
        config: {
          type: "CUSTOMERS",
          api_endpoint: "/page_customers",
          version: "v1",
          selectable_fields: {
            "Định danh": ["Page ID", "Page Name", "PSID", "Page Customer ID", "Customer ID", "Customer Name"],
            "Liên hệ": ["Phone Numbers", "Gender", "Birthday", "Lives In", "Can Inbox"],
            "Hội thoại": ["Thread ID", "Conversation Link"],
            "Ghi chú": ["Latest Note", "Note Creator", "Order ID in Note"],
            "Thời gian": ["Inserted At", "Updated At"]
          }
        }
      },
      {
        name: "Thống kê Nhân viên",
        id: "PAN_STAT_USERS",
        config: {
          type: "STAT_USERS",
          api_endpoint: "/statistics/users",
          version: "v1",
          selectable_fields: {
            "Nhân viên": ["Page ID", "Page Name", "User Name", "User FB ID"],
            "Tương tác": ["Inbox Count", "Comment Count", "Unique Inbox Count", "Unique Comment Count"],
            "Chuyển đổi": ["Phone Number Count", "Private Reply Count", "Avg Response Time (ms)"],
            "Thời gian": ["Hour"]
          }
        }
      },
      {
        name: "Thống kê Page",
        id: "PAN_STAT_PAGES",
        config: {
          type: "STAT_PAGES",
          api_endpoint: "/statistics/pages",
          version: "v1",
          selectable_fields: {
            "Định danh": ["Page ID", "Page Name", "Hour"],
            "Tin nhắn": ["New Inbox Count", "Page Inbox Count", "Customer Inbox Count", "Inbox Interactive Count"],
            "Comment": ["Page Comment Count", "Customer Comment Count"],
            "Khách hàng mới": ["New Customer Count", "Phone Number Count", "Unique Phone Number Count"],
            "Website": ["Website Unique Referral", "Website Guest Referral"]
          }
        }
      },
      {
        name: "Hội thoại từ Quảng cáo",
        id: "PAN_CONVERSATIONS_ADS",
        config: {
          type: "CONVERSATIONS_ADS",
          api_endpoint: "/export_data",
          version: "v1",
          selectable_fields: {
            "Định danh": ["Page ID", "Page Name", "Conversation ID", "Thread Key", "PSID"],
            "Khách hàng": ["Customer Name", "Customer FB ID", "Customer ID"],
            "Quảng cáo": ["Ad Clicks", "Is Banned"],
            "Nhân viên": ["Assignee Names", "Assignee IDs", "Recent Seen Users"],
            "Liên hệ": ["Recent Phone Numbers", "Tags"],
            "Thời gian": ["Inserted At", "Updated At"]
          }
        }
      },
      {
        name: "Chiến dịch Quảng cáo",
        id: "PAN_ADS_CAMPAIGNS",
        config: {
          type: "ADS_CAMPAIGNS",
          api_endpoint: "/statistics/pages_campaigns",
          version: "v1",
          selectable_fields: {
            "Định danh": ["Page ID", "Page Name", "Account ID", "Ad ID", "Adset ID"],
            "Ngân sách": ["Budget Remaining", "Daily Budget", "Currency"],
            "Trạng thái": ["Status"]
          }
        }
      },
      {
        name: "Mẫu Quảng cáo",
        id: "PAN_ADS",
        config: {
          type: "ADS",
          api_endpoint: "/statistics/ads",
          version: "v1",
          selectable_fields: {
            "Định danh": ["Page ID", "Page Name", "Ad ID", "Ad Name", "Status", "Currency"],
            "Chỉ số": ["Reach", "Impressions", "Spend"]
          }
        }
      },
      {
        name: "Tương tác Khách hàng",
        id: "PAN_ENGAGEMENT",
        config: {
          type: "ENGAGEMENT",
          api_endpoint: "/statistics/customer_engagements",
          version: "v1",
          selectable_fields: {
            "Định danh": ["Page ID", "Page Name", "Hour"],
            "Tương tác": ["Inbox", "Comment", "Total", "New Customer", "New Customer From Inbox", "New Customer Replied", "Customer Engagement New Inbox"]
          }
        }
      },
      {
        name: "Thống kê Tag",
        id: "PAN_STAT_TAGS",
        config: {
          type: "STAT_TAGS",
          api_endpoint: "/statistics/tags",
          version: "v1",
          selectable_fields: {
            "Định danh": ["Page ID", "Page Name", "Date"],
            "Tag": ["Tag ID", "Tag Name", "Tag Color", "Count"]
          }
        }
      },
      {
        name: "Bài viết",
        id: "PAN_POSTS",
        config: {
          type: "POSTS",
          api_endpoint: "/posts",
          version: "v1",
          selectable_fields: {
            "Định danh": ["Page ID", "Page Name", "Post ID", "Post Type"],
            "Nội dung": ["Message", "From ID", "From Name"],
            "Tương tác": ["Comment Count", "Phone Number Count", "Like Count", "Love Count", "Haha Count", "Wow Count", "Sad Count", "Angry Count", "Care Count"],
            "Thời gian": ["Inserted At"]
          }
        }
      },
      {
        name: "Danh sách Tag",
        id: "PAN_TAGS",
        config: {
          type: "TAGS",
          api_endpoint: "/tags",
          version: "v1",
          selectable_fields: {
            "Định danh": ["Page ID", "Page Name"],
            "Tag": ["Tag ID", "Tag Text", "Tag Color", "Tag Lighten Color"]
          }
        }
      }
    ]
  }
];
