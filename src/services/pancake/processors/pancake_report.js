import { fetchPancakeDataset } from '../api.js';
import { toUnixTimestamp, formatGmt7, sanitizeValue, parseHour } from '../helpers.js';

export async function processStandardReport(pageId, pageToken, config, options, taskId, task_logger) {
    const { startDate, endDate, templateType } = options;
    const since = toUnixTimestamp(startDate);
    const until = toUnixTimestamp(endDate, true);
    const pageName = options.pageNames ? options.pageNames[pageId] : pageId;

    let allRows = [];

    switch (config.type) {
        case "CONVERSATIONS":
            allRows = await fetchConversations(pageId, pageToken, since, until, pageName);
            break;
        case "CUSTOMERS":
            allRows = await fetchCustomers(pageId, pageToken, since, until, pageName);
            break;
        case "STAT_USERS":
            allRows = await fetchUserStats(pageId, pageToken, startDate, endDate, pageName);
            break;
        case "STAT_PAGES":
            allRows = await fetchPageStats(pageId, pageToken, since, until, pageName);
            break;
        case "CONVERSATIONS_ADS":
            allRows = await fetchConversationsAds(pageId, pageToken, since, until, pageName);
            break;
        case "ADS_CAMPAIGNS":
            allRows = await fetchAdsCampaigns(pageId, pageToken, since, until, pageName);
            break;
        case "ADS":
            allRows = await fetchAds(pageId, pageToken, since, until, pageName, options.adsType || "by_id");
            break;
        case "ENGAGEMENT":
            allRows = await fetchEngagement(pageId, pageToken, startDate, endDate, pageName);
            break;
        case "STAT_TAGS":
            allRows = await fetchStatTags(pageId, pageToken, since, until, pageName);
            break;
        case "POSTS":
            allRows = await fetchPosts(pageId, pageToken, since, until, pageName);
            break;
        case "TAGS":
            allRows = await fetchTags(pageId, pageToken, pageName);
            break;
        default:
            throw new Error(`Unsupported template type: ${config.type}`);
    }

    return allRows;
}

// Helper fetchers (mirroring Mod_Pancake.gs workers)

async function fetchConversations(pageId, pageToken, since, until, pageName, phoneMap = null) {
    let allConvs = [], lastId = "";
    const MAX_CONVS = 5000; // safety limit

    while (allConvs.length < MAX_CONVS) {
        const params = { since, until };
        if (lastId) params.last_conversation_id = lastId;

        const data = await fetchPancakeDataset({ endpoint: "/conversations", version: "v2" }, pageId, pageToken, params);
        const batch = data.conversations || [];
        if (!batch.length) break;

        allConvs = allConvs.concat(batch);
        lastId = batch[batch.length - 1].id;
        if (batch.length < 50) break; // Assuming page size is 50
    }

    return allConvs.map(c => {
        const ids = [], names = [], fbids = [];
        (c.customers || []).forEach(cu => {
            if (cu.id) ids.push(cu.id);
            if (cu.name) names.push(cu.name);
            if (cu.fb_id) fbids.push(cu.fb_id);
        });
        const PSID = fbids[0] || ids[0] || "";
        const phone = phoneMap ? (phoneMap[PSID] || "") : "";
        const lm = c.last_message || {};

        return {
            "Page ID": pageId,
            "Page Name": pageName,
            "Conversation ID": c.id,
            "Type": c.type || "",
            "Thread Key": c.thread_key || "",
            "Page UID": c.page_uid || "",
            "Snippet": c.snippet || "",
            "Unread": c.unread ? "Yes" : "No",
            "Is Read": c.is_read ? "Yes" : "No",
            "Tags": (c.tags || []).map(t => ((typeof t === 'object' && t !== null) ? (t.text || t.name || "") : (t ? String(t) : ""))).filter(Boolean).join(", "),
            "Last Message Text": lm.text || "",
            "Last Message Sender": lm.sender || "",
            "Last Message Time": formatGmt7(lm.created_at),
            "Inserted At": formatGmt7(c.inserted_at),
            "Updated At": formatGmt7(c.updated_at),
            "Customer IDs": ids.join(", "),
            "Customer Names": names.join(" | "),
            "Customer FB IDs": fbids.join(", "),
            "Has Phone": c.has_phone ? "Yes" : "No",
            "PSID": PSID,
            "Ad Clicks": "", "Is Banned": "", "Assignee Names": "", "Assignee IDs": "", "Recent Seen Users": "",
            "Recent Phone Numbers": phone
        };
    });
}

async function fetchCustomers(pageId, pageToken, since, until, pageName) {
    let allCustomers = [], pageNum = 1;
    while (true) {
        const params = { since, until, page_number: pageNum, page_size: 100 };
        const data = await fetchPancakeDataset({ endpoint: "/page_customers", version: "v1" }, pageId, pageToken, params);
        const batch = data.customers || [];
        if (!batch.length) break;
        allCustomers = allCustomers.concat(batch);
        if (data.total && allCustomers.length >= data.total) break;
        if (batch.length < 100) break;
        pageNum++;
    }

    return allCustomers.map(c => {
        let latestNote = "", noteCreator = "", orderId = "";
        const notes = Array.isArray(c.notes) ? c.notes : [];
        if (notes.length > 0) {
            const n = notes[0];
            latestNote = n.message || "";
            orderId = n.order_id || "";
            noteCreator = n.created_by ? (n.created_by.fb_name || n.created_by.uid || "") : "";
        }
        const threadId = c.thread_id || "";
        return {
            "Page ID": pageId, "Page Name": pageName, "PSID": c.psid || "",
            "Page Customer ID": c.id || "", "Customer ID": c.customer_id || "", "Customer Name": c.name || "",
            "Phone Numbers": sanitizeValue(c.phone_numbers), "Gender": c.gender || "", "Birthday": c.birthday || "",
            "Lives In": c.lives_in || "", "Can Inbox": c.can_inbox ? "Yes" : "No",
            "Thread ID": threadId, "Conversation Link": threadId ? `https://pancake.vn/${pageId}?c_id=${threadId}` : "",
            "Latest Note": latestNote, "Note Creator": noteCreator, "Order ID in Note": orderId,
            "Inserted At": formatGmt7(c.inserted_at), "Updated At": formatGmt7(c.updated_at)
        };
    });
}

async function fetchUserStats(pageId, pageToken, startDate, endDate, pageName) {
    const ds = startDate.split('-').reverse().join('/');
    const de = endDate.split('-').reverse().join('/');
    const dateRange = `${ds} 00:00:00 - ${de} 23:59:59`;

    const data = await fetchPancakeDataset({ endpoint: "/statistics/users", version: "v1" }, pageId, pageToken, { date_range: dateRange });
    if (!data.success || !data.data || !data.data.users) return [];

    return Object.values(data.data.users).map(u => ({
        "Page ID": pageId, "Page Name": pageName, "User Name": u.user_name || "", "User FB ID": u.user_fb_id || "",
        "Inbox Count": u.inbox_count || 0, "Comment Count": u.comment_count || 0,
        "Unique Inbox Count": u.unique_inbox_count || 0, "Unique Comment Count": u.unique_comment_count || 0,
        "Phone Number Count": u.phone_number_count || 0, "Private Reply Count": u.private_reply_count || 0,
        "Avg Response Time (ms)": u.average_response_time || 0, "Hour": u.hour || ""
    }));
}

async function fetchPageStats(pageId, pageToken, since, until, pageName) {
    const data = await fetchPancakeDataset({ endpoint: "/statistics/pages", version: "v1" }, pageId, pageToken, { since, until });
    if (!data.success || !data.data) return [];

    return data.data.map(s => ({
        "Page ID": pageId, "Page Name": pageName, "Hour": s.hour || "", "New Inbox Count": s.new_inbox_count || 0,
        "Page Inbox Count": s.page_inbox_count || 0, "Customer Inbox Count": s.customer_inbox_count || 0,
        "Inbox Interactive Count": s.inbox_interactive_count || 0, "Page Comment Count": s.page_comment_count || 0,
        "Customer Comment Count": s.customer_comment_count || 0, "New Customer Count": s.new_customer_count || 0,
        "Phone Number Count": s.phone_number_count || 0, "Unique Phone Number Count": s.uniq_phone_number_count || 0,
        "Website Unique Referral": s.today_uniq_website_referral || 0, "Website Guest Referral": s.today_website_guest_referral || 0
    }));
}

async function fetchConversationsAds(pageId, pageToken, since, until, pageName) {
    let allData = [], offset = 0;
    while (allData.length < 5000) {
        const data = await fetchPancakeDataset({ endpoint: "/export_data", version: "v1" }, pageId, pageToken, { since, until, action: "conversations_from_ads", offset });
        const batch = data.data || [];
        if (!batch.length) break;
        allData = allData.concat(batch);
        offset += batch.length;
        if (batch.length < 60) break;
    }

    return allData.map(c => {
        const custs = c.customers || [];
        const seenUsers = (c.recent_seen_users || []).map(u => u.fb_name + (u.seen_at ? ` (${formatGmt7(u.seen_at)})` : "")).filter(Boolean).join(", ");
        return {
            "Page ID": pageId, "Page Name": pageName, "Conversation ID": c.id || "", "Thread Key": c.thread_key || "", "PSID": c.psid || "",
            "Customer Name": custs.map(cu => cu.name).filter(Boolean).join(" | "),
            "Customer FB ID": custs.map(cu => cu.fb_id).filter(Boolean).join(", "),
            "Customer ID": custs.map(cu => cu.id).filter(Boolean).join(", "),
            "Ad Clicks": sanitizeValue(c.ad_clicks), "Is Banned": c.is_banned ? "Yes" : "No",
            "Assignee Names": (c.assignees || []).map(a => a.name).filter(Boolean).join(", "),
            "Assignee IDs": (c.assignees || []).map(a => a.id).filter(Boolean).join(", "),
            "Recent Seen Users": seenUsers, "Recent Phone Numbers": sanitizeValue(c.recent_phone_numbers),
            "Tags": (c.tags || []).map(t => ((typeof t === 'object' && t !== null) ? (t.text || t.name || "") : (t ? String(t) : ""))).filter(Boolean).join(", "),
            "Inserted At": formatGmt7(c.inserted_at), "Updated At": formatGmt7(c.updated_at)
        };
    });
}

async function fetchAdsCampaigns(pageId, pageToken, since, until, pageName) {
    const data = await fetchPancakeDataset({ endpoint: "/statistics/pages_campaigns", version: "v1" }, pageId, pageToken, { since, until });
    const campaigns = Array.isArray(data) ? data : (data.data || []);
    return campaigns.map(c => ({
        "Page ID": pageId, "Page Name": pageName, "Account ID": c.account_id || "", "Ad ID": c.ad_id || "", "Adset ID": c.adset_id || "",
        "Budget Remaining": c.budget_remaining || "", "Daily Budget": c.daily_budget || "", "Currency": c.currency || "", "Status": c.status || ""
    }));
}

async function fetchAds(pageId, pageToken, since, until, pageName, adsType) {
    const data = await fetchPancakeDataset({ endpoint: "/statistics/ads", version: "v1" }, pageId, pageToken, { since, until, type: adsType });
    const ads = Array.isArray(data) ? data : (data.data || []);
    console.log(ads);
    return ads.map(a => ({
        "Page ID": pageId, "Page Name": pageName, "Ad Name": a.name || "", "Ad ID": a.ad_id || "", "Status": a.status || "", "Currency": a.currency || "",
        "Reach": a.reach || 0, "Impressions": a.impressions || 0, "Spend": a.spend || 0
    }));
}

async function fetchEngagement(pageId, pageToken, startDate, endDate, pageName) {
    const ds = startDate.split('-').reverse().join('/');
    const de = endDate.split('-').reverse().join('/');
    const dateRange = `${ds} 00:00:00 - ${de} 23:59:59`;
    const data = await fetchPancakeDataset({ endpoint: "/statistics/customer_engagements", version: "v1" }, pageId, pageToken, { date_range: dateRange });
    if (!data.success) return [];
    const stats = data.statistics || [];
    return stats.map(s => ({
        "Page ID": pageId, "Page Name": pageName, "Hour": parseHour(s.hour) || "",
        "Inbox": s.inbox || 0, "Comment": s.comment || 0, "Total": s.total || 0, "New Customer": s.new_customer || 0,
        "New Customer From Inbox": s.new_customer_from_inbox || 0, "New Customer Replied": s.new_customer_replied || 0,
        "Customer Engagement New Inbox": s.customer_engagement_new_inbox || 0
    }));
}

async function fetchStatTags(pageId, pageToken, since, until, pageName) {
    const data = await fetchPancakeDataset({ endpoint: "/statistics/tags", version: "v1" }, pageId, pageToken, { since, until });
    if (!data.success || !data.data) return [];
    const categories = data.data.categories || [];
    const series = data.data.series || {};
    const tagsInfo = {};
    (data.tags || []).forEach(t => { tagsInfo[t.text || t.id] = { id: t.id, text: t.text, color: t.color }; });
    const rows = [];
    Object.keys(series).forEach(tagName => {
        const counts = series[tagName] || [];
        const info = tagsInfo[tagName] || { id: "", text: tagName, color: "" };
        categories.forEach((date, i) => {
            if (counts[i] > 0) {
                rows.push({ "Page ID": pageId, "Page Name": pageName, "Date": date, "Tag ID": String(info.id), "Tag Name": info.text, "Tag Color": info.color, "Count": counts[i] });
            }
        });
    });
    return rows;
}

async function fetchPosts(pageId, pageToken, since, until, pageName) {
    let allPosts = [], pageNum = 1;
    while (allPosts.length < 5000) {
        const data = await fetchPancakeDataset({ endpoint: "/posts", version: "v1" }, pageId, pageToken, { since, until, page_number: pageNum, page_size: 30 });
        const batch = data.posts || [];
        if (!batch.length) break;
        allPosts = allPosts.concat(batch);
        if (batch.length < 30 || (data.total && allPosts.length >= data.total)) break;
        pageNum++;
    }
    return allPosts.map(p => {
        const reactions = p.reactions || {};
        const from = p.from || {};
        return {
            "Page ID": pageId, "Page Name": pageName, "Post ID": p.id || "", "Post Type": p.type || "", "Message": p.message || "",
            "From ID": from.id || "", "From Name": from.name || "", "Comment Count": p.comment_count || 0, "Phone Number Count": p.phone_number_count || 0,
            "Like Count": reactions.like_count || 0, "Love Count": reactions.love_count || 0, "Haha Count": reactions.haha_count || 0,
            "Wow Count": reactions.wow_count || 0, "Sad Count": reactions.sad_count || 0, "Angry Count": reactions.angry_count || 0,
            "Care Count": reactions.care_count || 0, "Inserted At": formatGmt7(p.inserted_at)
        };
    });
}

async function fetchTags(pageId, pageToken, pageName) {
    const data = await fetchPancakeDataset({ endpoint: "/tags", version: "v1" }, pageId, pageToken);
    const tags = data.tags || [];
    return tags.map(t => ({
        "Page ID": pageId, "Page Name": pageName, "Tag ID": String(t.id || ""), "Tag Text": t.text || "", "Tag Color": t.color || "", "Tag Lighten Color": t.lighten_color || ""
    }));
}

// Internal exports for pancake_full.js
export { fetchConversations, fetchConversationsAds };
export async function buildPhoneMap(pageId, pageToken, since, until) {
    const map = {};
    let pageNum = 1;
    while (true) {
        const data = await fetchPancakeDataset({ endpoint: "/page_customers", version: "v1" }, pageId, pageToken, { since, until, page_number: pageNum, page_size: 100 });
        const batch = data.customers || [];
        if (!batch.length) break;
        batch.forEach(c => { if (c.psid && c.phone_numbers) map[c.psid] = sanitizeValue(c.phone_numbers); });
        if (batch.length < 100) break;
        pageNum++;
    }
    return map;
}
