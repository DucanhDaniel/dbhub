export const TEST_USER = {
  username: "admin_test",
  email: "admin_test@opendb.com",
  password: "password123",
  settings: {
    "POSCAKE_ACCESS_TOKEN": process.env.POSCAKE_API_KEY,
    "TIKTOK_ACCESS_TOKEN": process.env.TIKTOK_ACCESS_TOKEN,
    "FACEBOOK_ACCESS_TOKEN": process.env.FACEBOOK_ACCESS_TOKEN,
  }
};

export const POSCAKE_TEST_CASES = [
  {
    name: "Báo cáo đơn hàng chi tiết (Full Data)",
    taskType: 'POSCAKE_FLATTENED',
    params: {
      shopId: "2443210",
      templateName: "Báo cáo đơn hàng chi tiết (Full Data)",
      startDate: "2023-10-01",
      endDate: "2023-10-01",
      selectedFields: ["id", "display_id", "status_name", "total_price", "inserted_at"]
    }
  }
];
