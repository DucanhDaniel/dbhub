export const GADS_API_VERSION = 'v22';

export const UI_TO_GAQL_MAP = {
   // == Trường Bắt buộc (Mandatory) / ID ==
   'campaign_id': 'campaign.id',
   'adgroup_id': 'ad_group.id',
   'ad_id': 'ad_group_ad.ad.id',
   'asset_id': 'asset.id',
   'product_item_id': 'segments.product_item_id',
   'age_range': 'ad_group_criterion.age_range.type',
   'gender': 'ad_group_criterion.gender.type',
   'keyword': 'ad_group_criterion.keyword.text',
   'search_term': 'search_term_view.search_term',

   'location_id': 'campaign_criterion.location.geo_target_constant',
   'country_id': 'geographic_view.country_criterion_id',

   // == Phân đoạn (Segments) ==
   'date': 'segments.date',
   'device': 'segments.device',
   'ad_network_type': 'segments.ad_network_type',
   'click_type': 'segments.click_type',

   // == Thuộc tính (Attributes) ==
   'campaign_name': 'campaign.name',
   'campaign_status': 'campaign.status',
   'advertising_channel_type': 'campaign.advertising_channel_type',
   'bidding_strategy_type': 'campaign.bidding_strategy_type',
   'start_date': 'campaign.start_date',
   'end_date': 'campaign.end_date',
   'currency_code': 'customer.currency_code',
   'optimization_score': 'campaign.optimization_score',
   'budget': 'campaign_budget.amount_micros',
   'adgroup_name': 'ad_group.name',
   'adgroup_status': 'ad_group.status',
   'ad_name': 'ad_group_ad.ad.name',
   'ad_status': 'ad_group_ad.status',

   // [SỬA LỖI V15] Cập nhật các trường tên cho Location Report
   'location_name': 'campaign_criterion.display_name',
   'location_type': 'campaign_criterion.type',
   'location_status': 'campaign_criterion.status',

   'geographic_location_type': 'geographic_view.location_type',

   'match_type': 'ad_group_criterion.keyword.match_type',
   'keyword_status': 'ad_group_criterion.status',
   'quality_score': 'ad_group_criterion.quality_info.quality_score',
   'asset_name': 'asset.name',
   'asset_type': 'asset.type',
   'asset_text': 'asset.text_asset.text',
   'image_url': 'asset.image_asset.full_size.url',
   'asset_performance': 'ad_group_ad_asset_view.performance_label',

   'product_title': 'segments.product_title',
   'product_brand': 'segments.product_brand',
   'product_type_l1': 'segments.product_type_l1',

   // == Số liệu Hiệu suất (Performance) ==
   'impressions': 'metrics.impressions',
   'clicks': 'metrics.clicks',
   'ctr': 'metrics.ctr',
   'cpc': 'metrics.average_cpc',
   'cost': 'metrics.cost_micros',
   'view_through_conversions': 'metrics.view_through_conversions',

   // == Số liệu Chuyển đổi (Conversions) ==
   'conversions': 'metrics.conversions',
   'conversions_value': 'metrics.conversions_value',
   'conversions_rate': 'metrics.conversions_from_interactions_rate', // Sẽ được tính toán
   'cost_per_conversion': 'metrics.cost_per_conversion',
   'value_per_conversion': 'metrics.value_per_conversion',
   'all_conversions': 'metrics.all_conversions',
   'all_conversions_value': 'metrics.all_conversions_value',
   'all_conversions_rate': 'metrics.all_conversions_from_interactions_rate', // Sẽ được tính toán

   // == Số liệu Cạnh tranh (Impression Share) ==
   'search_impression_share': 'metrics.search_impression_share',
   'search_top_impression_share': 'metrics.search_top_impression_share',
   'search_absolute_top_impression_share': 'metrics.search_absolute_top_impression_share',
   'search_budget_lost_impression_share': 'metrics.search_budget_lost_impression_share',
   'search_rank_lost_impression_share': 'metrics.search_rank_lost_impression_share',
   'top_impression_percentage': 'metrics.top_impression_percentage',
   'absolute_top_impression_percentage': 'metrics.absolute_top_impression_percentage'
};

export const MICROS_PROCESSING_MAP = {
   // Tên kỹ thuật GAQL : Tên thân thiện (Tiêu đề cột)
   'metrics.cost_micros': 'cost',
   'metrics.average_cpc': 'average_cpc',
   'metrics.cost_per_conversion': 'cost_per_conversion',
   'metrics.value_per_conversion': 'value_per_conversion',
   'campaign_budget.amount_micros': 'budget'
};

export const GOOGLE_ADS_REPORT_TEMPLATES_STRUCTURE = [
   {
      groupName: "GGA: Google Ads Reports",
      templates: [
         {
            name: "Campaign Performance Report",
            config: {
               type: "GAQL_REPORT",
               resource: "campaign",
               mandatory_fields: ["campaign_id", "date"],
               selectable_fields: {
                  "1. Thuộc tính Chiến dịch (Attributes)": [
                     "campaign_id", "campaign_name", "campaign_status", "advertising_channel_type",
                     "bidding_strategy_type", "budget", "start_date", "end_date",
                     "currency_code", "optimization_score",
                  ],
                  "2. Số liệu Hiệu suất (Performance)": [
                     "cost", "impressions", "clicks", "ctr", "average_cpc",
                  ],
                  "3. Số liệu Chuyển đổi (Conversions)": [
                     "conversions",
                     "cost_per_conversion",
                     "conversions_value",
                     "value_per_conversion",
                     "all_conversions",
                     "all_conversions_value"
                  ],
                  "4. Phân đoạn (Segments)": [
                     "date", "device", "ad_network_type"
                  ]
               }
            }
         },
         {
            name: "Campaign Click Type Report",
            config: {
               type: "GAQL_REPORT",
               resource: "campaign",
               mandatory_fields: ["campaign_id", "date", "click_type"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name", "campaign_status"
                  ],
                  "2. Số liệu (Metrics)": [
                     "cost", "impressions", "clicks", "ctr", "conversions", "all_conversions"
                  ],
                  "3. Phân đoạn (Segments)": [
                     "date", "device", "ad_network_type",
                     "click_type"
                  ]
               }
            }
         },
         {
            name: "Campaign View-Through Report",
            config: {
               type: "GAQL_REPORT",
               resource: "campaign",
               mandatory_fields: ["campaign_id", "date"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name", "campaign_status"
                  ],
                  "2. Số liệu (Metrics)": [
                     "cost", "impressions", "clicks",
                     "view_through_conversions"
                  ],
                  "3. Phân đoạn (Segments)": [
                     "date", "device", "ad_network_type"
                  ]
               }
            }
         },
         {
            name: "Campaign Conversion Rate",
            config: {
               type: "GAQL_REPORT",
               resource: "campaign",
               mandatory_fields: ["campaign_id", "date"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name", "campaign_status"
                  ],
                  "2. Số liệu Chuyển đổi (Metrics)": [
                     "clicks",
                     "conversions",
                     "conversions_rate",
                     "cost_per_conversion",
                     "all_conversions",
                     "all_conversions_rate"
                  ],
                  "3. Phân đoạn (Segments)": [
                     "date", "device"
                  ]
               }
            }
         },
         {
            name: "Ad Group Performance Report",
            config: {
               type: "GAQL_REPORT",
               resource: "ad_group",
               mandatory_fields: ["adgroup_id", "date"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "adgroup_status", "currency_code"
                  ],
                  "2. Số liệu Hiệu suất (Metrics)": [
                     "cost", "impressions", "clicks", "ctr", "average_cpc"
                  ],
                  "3. Số liệu Chuyển đổi (Conversions)": [
                     "conversions", "conversions_rate", "cost_per_conversion", "all_conversions"
                  ],
                  "4. Phân đoạn (Segments)": [
                     "date", "device", "ad_network_type"
                  ]
               }
            }
         },
         {
            name: "Google Ad Performance Report",
            config: {
               type: "GAQL_REPORT",
               resource: "ad_group_ad",
               mandatory_fields: ["ad_id", "date"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name", "adgroup_id", "adgroup_name",
                     "ad_id", "ad_name", "ad_status"
                  ],
                  "2. Số liệu Hiệu suất (Metrics)": [
                     "cost", "impressions", "clicks", "ctr", "average_cpc"
                  ],
                  "3. Số liệu Chuyển đổi (Conversions)": [
                     "conversions", "conversions_rate", "cost_per_conversion"
                  ],
                  "4. Phân đoạn (Segments)": [
                     "date", "device", "ad_network_type"
                  ]
               }
            }
         },
         {
            name: "Age Report",
            config: {
               type: "GAQL_REPORT",
               resource: "age_range_view",
               mandatory_fields: ["adgroup_id", "age_range", "date"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "age_range"
                  ],
                  "2. Số liệu (Metrics)": [
                     "cost", "impressions", "clicks", "ctr", "average_cpc",
                     "conversions", "cost_per_conversion", "all_conversions"
                  ],
                  "3. Phân đoạn (Segments)": [
                     "date", "device"
                  ]
               }
            }
         },
         {
            name: "Gender Report",
            config: {
               type: "GAQL_REPORT",
               resource: "gender_view",
               mandatory_fields: ["adgroup_id", "gender", "date"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "gender"
                  ],
                  "2. Số liệu (Metrics)": [
                     "cost", "impressions", "clicks", "ctr", "average_cpc",
                     "conversions", "cost_per_conversion", "all_conversions"
                  ],
                  "3. Phân đoạn (Segments)": [
                     "date", "device"
                  ]
               }
            }
         },
         {
            name: "Location Report",
            config: {
               type: "GAQL_REPORT",
               resource: "location_view",
               mandatory_fields: ["campaign_id", "location_id", "date"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name",
                     "location_id",
                     "location_name",
                     "location_type",
                     "location_status"
                  ],
                  "2. Số liệu (Metrics)": [
                     "cost", "impressions", "clicks", "ctr",
                     "conversions", "cost_per_conversion", "all_conversions"
                  ],
                  "3. Phân đoạn (Segments)": [
                     "date"
                  ]
               }
            }
         },
         {
            name: "Keyword Performance",
            config: {
               type: "GAQL_REPORT",
               resource: "keyword_view",
               mandatory_fields: ["adgroup_id", "keyword", "date"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name", "adgroup_id", "adgroup_name",
                     "keyword", "match_type", "keyword_status", "quality_score"
                  ],
                  "2. Số liệu (Metrics)": [
                     "cost", "impressions", "clicks", "ctr", "average_cpc",
                     "conversions", "cost_per_conversion", "all_conversions"
                  ],
                  "3. Phân đoạn (Segments)": [
                     "date", "device"
                  ]
               }
            }
         },
         {
            name: "Search Term Report",
            config: {
               type: "GAQL_REPORT",
               resource: "search_term_view",
               mandatory_fields: ["adgroup_id", "search_term", "date"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "search_term"
                  ],
                  "2. Số liệu (Metrics)": [
                     "cost", "impressions", "clicks", "ctr",
                     "conversions", "cost_per_conversion", "all_conversions"
                  ],
                  "3. Phân đoạn (Segments)": [
                     "date", "device"
                  ]
               }
            }
         },
         {
            name: "Ad Asset Report",
            config: {
               type: "GAQL_REPORT",
               resource: "ad_group_ad_asset_view",
               mandatory_fields: ["ad_id", "asset_id", "date"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "ad_id",
                     "asset_id", "asset_name", "asset_type",
                     "asset_text", "image_url", "asset_performance"
                  ],
                  "2. Số liệu (Metrics)": [
                     "cost", "impressions", "clicks", "ctr", "all_conversions"
                  ],
                  "3. Phân đoạn (Segments)": [
                     "date"
                  ]
               }
            }
         },
         {
            name: "Shopping Product Report",
            config: {
               type: "GAQL_REPORT",
               resource: "shopping_performance_view",
               mandatory_fields: ["campaign_id", "product_item_id", "date"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name", "adgroup_id", "adgroup_name",
                     "product_item_id",
                     "product_title",
                     "product_brand",
                     "product_type_l1"
                  ],
                  "2. Số liệu (Metrics)": [
                     "cost", "impressions", "clicks", "ctr",
                     "conversions", "conversions_value", "all_conversions"
                  ],
                  "3. Phân đoạn (Segments)": [
                     "date"
                  ]
               }
            }
         },
         {
            name: "Campaign Impression Share",
            config: {
               type: "GAQL_REPORT",
               resource: "campaign",
               mandatory_fields: ["campaign_id", "date"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name", "campaign_status", "currency_code"
                  ],
                  "2. Số liệu Cạnh tranh (IS)": [
                     "search_impression_share", "search_top_impression_share", "search_absolute_top_impression_share",
                     "search_budget_lost_impression_share", "search_rank_lost_impression_share",
                     "top_impression_percentage", "absolute_top_impression_percentage"
                  ],
                  "3. Số liệu Hiệu suất (Tham khảo)": [
                     "cost", "impressions", "clicks"
                  ],
                  "4. Phân đoạn (Segments)": [
                     "date"
                  ]
               }
            }
         },
         {
            name: "Ad Group Impression Share",
            config: {
               type: "GAQL_REPORT",
               resource: "ad_group",
               mandatory_fields: ["adgroup_id", "date"],
               selectable_fields: {
                  "1. Thuộc tính (Attributes)": [
                     "campaign_id", "campaign_name", "adgroup_id", "adgroup_name"
                  ],
                  "2. Số liệu Cạnh tranh (IS)": [
                     "search_impression_share", "search_rank_lost_impression_share"
                  ],
                  "3. Số liệu Hiệu suất (Tham khảo)": [
                     "cost", "impressions", "clicks"
                  ],
                  "4. Phân đoạn (Segments)": [
                     "date"
                  ]
               }
            }
         }
      ]
   }
];
