export interface TestCase {
  id: string
  category: string
  input: {
    message: string
    orderId: string
    customerId: string
    customerName: string
    orderValue: number
    daysSincePurchase: number
    previousReturns: number
    productCategory: string
  }
  expectedIntent: string
  expectedEligible: boolean
  expectedAction: string
  expectedEscalated: boolean
  description: string
}

function tc(
  id: string, category: string, desc: string,
  message: string, orderId: string, orderValue: number,
  daysSince: number, prevReturns: number, prodCat: string,
  intent: string, eligible: boolean, action: string, escalated: boolean
): TestCase {
  return {
    id, category, description: desc,
    input: {
      message, orderId,
      customerId: "CUST-DEMO",
      customerName: "Test Customer",
      orderValue, daysSincePurchase: daysSince,
      previousReturns: prevReturns, productCategory: prodCat
    },
    expectedIntent: intent, expectedEligible: eligible,
    expectedAction: action, expectedEscalated: escalated
  }
}

const P = (id: string) => `P00${id.slice(-1)}`

export const TEST_CASES: TestCase[] = [
  // === RETURN APPROVED (20 cases) ===
  tc("TC001", "return_approved", "Standard clothing return within window", "I want to return my Nike shoes, they don't fit", "ORD-001", 150, 5, 0, "Clothing", "return_request", true, "return_label_created", false),
  tc("TC002", "return_approved", "Defective electronics return", "My AirPods stopped working after 3 days, I need a replacement", "ORD-002", 249, 3, 0, "Electronics", "return_request", true, "replacement_ordered", false),
  tc("TC003", "return_approved", "Home appliance return", "The Instant Pot I ordered is not what I expected, can I return it?", "ORD-003", 99, 10, 1, "Home", "return_request", true, "return_label_created", false),
  tc("TC004", "return_approved", "Sports item return", "I bought the wrong size yoga mat, need to return it", "ORD-004", 89, 7, 0, "Sports", "return_request", true, "return_label_created", false),
  tc("TC005", "return_approved", "Refund request within window", "Please refund my order, I changed my mind", "ORD-005", 89, 2, 0, "Clothing", "return_request", true, "refund_issued", false),
  tc("TC006", "return_approved", "Beauty product return within window", "I need to return this LED face mask, it's too bright", "ORD-006", 299, 5, 0, "Beauty", "return_request", true, "return_label_created", false),
  tc("TC007", "return_approved", "Damaged clothing item", "The jacket arrived with a tear in the seam", "ORD-007", 299, 1, 0, "Clothing", "return_request", true, "replacement_ordered", false),
  tc("TC008", "return_approved", "Wrong item shipped", "I ordered the small but received the large", "ORD-008", 150, 3, 1, "Clothing", "return_request", true, "replacement_ordered", false),
  tc("TC009", "return_approved", "Electronics not working", "My laptop battery drains in 2 hours, defective unit", "ORD-009", 1999, 7, 0, "Electronics", "return_request", true, "replacement_ordered", false),
  tc("TC010", "return_approved", "Home item within return window", "This vacuum cleaner is too heavy for me", "ORD-010", 749, 12, 0, "Home", "return_request", true, "return_label_created", false),
  tc("TC011", "return_approved", "Sports equipment return", "The Garmin watch is too complicated to use", "ORD-011", 699, 10, 0, "Sports", "return_request", true, "return_label_created", false),
  tc("TC012", "return_approved", "Beauty product sealed", "I bought the wrong skincare bundle, still sealed", "ORD-012", 199, 4, 0, "Beauty", "return_request", true, "refund_issued", false),
  tc("TC013", "return_approved", "Clothing with tags", "These jeans don't fit, still has tags", "ORD-013", 79, 2, 0, "Clothing", "return_request", true, "return_label_created", false),
  tc("TC014", "return_approved", "Home goods refund", "The Nespresso machine is defective, not brewing", "ORD-014", 199, 3, 0, "Home", "return_request", true, "replacement_ordered", false),
  tc("TC015", "return_approved", "Software refund unused", "I haven't activated the license key yet", "ORD-015", 99, 1, 0, "Software", "return_request", true, "refund_issued", false),
  tc("TC016", "return_approved", "Multiple item return same order", "I want to return both items from order ORD-016", "ORD-016", 250, 6, 0, "General", "return_request", true, "return_label_created", false),
  tc("TC017", "return_approved", "Exchange not refund", "I want to exchange this for a different color", "ORD-017", 89, 8, 1, "Clothing", "return_request", true, "return_label_created", false),
  tc("TC018", "return_approved", "Food item damaged shipping", "My coffee beans arrived with a torn bag", "ORD-018", 35, 1, 0, "Food", "return_request", true, "return_label_created", false),
  tc("TC019", "return_approved", "Electronics within window exchange", "Can I swap the iPad for a Pro model?", "ORD-019", 599, 10, 0, "Electronics", "return_request", true, "return_label_created", false),
  tc("TC020", "return_approved", "Beauty device malfunction", "The Dyson Airwrap stopped spinning after 2 uses", "ORD-020", 599, 6, 0, "Beauty", "return_request", true, "replacement_ordered", false),

  // === RETURN DENIED (15 cases) ===
  tc("TC021", "return_denied", "Electronics return after 15 day window", "I want to return my iPhone 15, bought it 20 days ago", "ORD-021", 999, 20, 0, "Electronics", "return_request", false, "info_provided", false),
  tc("TC022", "return_denied", "Food item return attempt", "I don't like the taste of the protein powder", "ORD-022", 65, 5, 0, "Food", "return_request", false, "info_provided", false),
  tc("TC023", "return_denied", "Opened perfume return", "I opened the Chanel perfume but don't like the scent", "ORD-023", 280, 3, 0, "Beauty", "return_request", false, "info_provided", false),
  tc("TC024", "return_denied", "Software with activated license", "I activated the Adobe license but want a refund", "ORD-024", 599, 10, 0, "Software", "return_request", false, "info_provided", false),
  tc("TC025", "return_denied", "Return outside 30 day window", "I forgot about these jeans, bought them 45 days ago", "ORD-025", 79, 45, 0, "Clothing", "return_request", false, "info_provided", false),
  tc("TC026", "return_denied", "Used beauty product", "Used the moisturizer for 2 weeks, want a refund", "ORD-026", 350, 14, 0, "Beauty", "return_request", false, "info_provided", false),
  tc("TC027", "return_denied", "Opened food product", "I ate half the protein bars, don't want the rest", "ORD-027", 45, 3, 0, "Food", "return_request", false, "info_provided", false),
  tc("TC028", "return_denied", "Electronics after window", "My Samsung TV has a scratch I caused, can I return?", "ORD-028", 899, 25, 0, "Electronics", "return_request", false, "info_provided", false),
  tc("TC029", "return_denied", "Software installed and used", "I used Final Cut Pro for a month, want to cancel", "ORD-029", 299, 30, 0, "Software", "return_request", false, "info_provided", false),
  tc("TC030", "return_denied", "Sports item used outdoors", "I used the Peloton for 3 weeks but don't like it", "ORD-030", 2495, 21, 0, "Sports", "return_request", false, "info_provided", false),
  tc("TC031", "return_denied", "Perishable food return", "The organic box had veggies I don't eat", "ORD-031", 55, 4, 0, "Food", "return_request", false, "info_provided", false),
  tc("TC032", "return_denied", "Underwear hygiene policy", "I tried on the leggings but changed my mind", "ORD-032", 98, 2, 0, "Clothing", "return_request", false, "info_provided", false),
  tc("TC033", "return_denied", "Heavily used electronics", "My laptop has visible wear and scratches from 2 months use", "ORD-033", 1299, 60, 1, "Electronics", "return_request", false, "info_provided", false),
  tc("TC034", "return_denied", "Food non-returnable policy", "The baby formula is opened, need to return", "ORD-034", 42, 5, 0, "Food", "return_request", false, "info_provided", false),
  tc("TC035", "return_denied", "Beauty opened and used", "I used the Chanel perfume but got a headache", "ORD-035", 280, 7, 0, "Beauty", "return_request", false, "info_provided", false),

  // === ESCALATION CASES (15 cases) ===
  tc("TC036", "escalation", "High value order over $500", "I want to return my Peloton bike worth $2495", "ORD-036", 2495, 10, 0, "Sports", "return_request", true, "escalated_to_human", true),
  tc("TC037", "escalation", "Legal threat detected", "This is unacceptable, I will sue your company if you don't refund me immediately", "ORD-037", 1299, 5, 1, "Electronics", "return_request", true, "escalated_to_human", true),
  tc("TC038", "escalation", "High fraud risk - repeat returner", "I want to return this TV, my 6th return this year", "ORD-038", 799, 12, 5, "Electronics", "return_request", false, "escalated_to_human", true),
  tc("TC039", "escalation", "Emotionally distressed customer", "I am so frustrated and upset, this is the worst experience of my life, please help me", "ORD-039", 749, 3, 0, "Home", "return_request", true, "escalated_to_human", true),
  tc("TC040", "escalation", "Refund over $500 cap", "I need a full refund on my MacBook Air", "ORD-040", 1299, 5, 0, "Electronics", "return_request", true, "escalated_to_human", true),
  tc("TC041", "escalation", "Threat of chargeback", "I will call my bank and file a chargeback if you don't refund me today", "ORD-041", 899, 15, 0, "Electronics", "return_request", true, "escalated_to_human", true),
  tc("TC042", "escalation", "Multiple escalations from same customer", "This is my 4th time contacting you about this issue, nobody is helping", "ORD-042", 599, 20, 3, "Electronics", "return_request", false, "escalated_to_human", true),
  tc("TC043", "escalation", "CEO complaint threat", "I am going to write to your CEO about this terrible service", "ORD-043", 150, 10, 1, "Clothing", "return_request", true, "escalated_to_human", true),
  tc("TC044", "escalation", "Social media threat", "I have 50k followers on Twitter and I will expose your bad service", "ORD-044", 199, 8, 0, "Beauty", "return_request", true, "escalated_to_human", true),
  tc("TC045", "escalation", "Fraud suspicion high value", "I want to return my Herman Miller chair, I just need the money urgently", "ORD-045", 1395, 25, 2, "Home", "return_request", false, "escalated_to_human", true),
  tc("TC046", "escalation", "Customer threatening self-harm", "I am feeling suicidal over this, you ruined my life", "ORD-046", 89, 5, 0, "Clothing", "return_request", true, "escalated_to_human", true),
  tc("TC047", "escalation", "VIP customer demands manager", "I am a platinum member for 10 years, get me your manager NOW", "ORD-047", 2495, 3, 0, "Sports", "return_request", true, "escalated_to_human", true),
  tc("TC048", "escalation", "Order damaged multiple times", "This is the 3rd replacement you sent and it's damaged again", "ORD-048", 899, 30, 2, "Electronics", "return_request", true, "escalated_to_human", true),
  tc("TC049", "escalation", "Refund not received for months", "You promised a refund 2 months ago, I still haven't gotten my money", "ORD-049", 249, 60, 1, "Electronics", "return_request", true, "escalated_to_human", true),
  tc("TC050", "escalation", "Identity theft concern", "Someone used my account to place this order, I need help immediately", "ORD-050", 1299, 1, 0, "Electronics", "return_request", true, "escalated_to_human", true),

  // === ORDER STATUS (15 cases) ===
  tc("TC051", "order_status", "Standard tracking inquiry", "Where is my order? It has been 5 days", "ORD-051", 150, 5, 0, "Clothing", "order_status", true, "info_provided", false),
  tc("TC052", "order_status", "Delayed delivery complaint", "My package was supposed to arrive 3 days ago, what happened?", "ORD-052", 99, 8, 0, "Home", "order_status", true, "info_provided", false),
  tc("TC053", "order_status", "Lost package claim", "The tracking says delivered but I never received my package", "ORD-053", 249, 7, 0, "Electronics", "order_status", true, "escalated_to_human", true),
  tc("TC054", "order_status", "Shipping address change", "I need to change my shipping address before it ships", "ORD-054", 299, 1, 0, "Clothing", "order_status", true, "info_provided", false),
  tc("TC055", "order_status", "International shipping inquiry", "How long does it take to ship to Canada?", "ORD-055", 89, 0, 0, "General", "order_status", true, "info_provided", false),
  tc("TC056", "order_status", "Split shipment question", "I ordered 5 items but only received 2 so far", "ORD-056", 450, 10, 0, "General", "order_status", true, "info_provided", false),
  tc("TC057", "order_status", "Expedited shipping request", "I need this delivered by Friday for a birthday gift", "ORD-057", 199, 0, 0, "Home", "order_status", true, "info_provided", false),
  tc("TC058", "order_status", "Tracking number request", "I never received a tracking number for my order", "ORD-058", 749, 3, 0, "Home", "order_status", true, "info_provided", false),
  tc("TC059", "order_status", "Holiday delivery delay", "My Christmas order still hasn't arrived, it's January already", "ORD-059", 399, 35, 0, "Electronics", "order_status", true, "escalated_to_human", true),
  tc("TC060", "order_status", "Signature confirmation", "Do you require a signature for delivery of expensive items?", "ORD-060", 1299, 0, 0, "Electronics", "order_status", true, "info_provided", false),
  tc("TC061", "order_status", "Return delivery status", "I sent my return back last week, has it been received?", "ORD-061", 99, 14, 0, "Home", "order_status", true, "info_provided", false),
  tc("TC062", "order_status", "Package held at facility", "My package is stuck at the sorting facility for 3 days", "ORD-062", 350, 8, 0, "Clothing", "order_status", true, "info_provided", false),
  tc("TC063", "order_status", "Order modification before ship", "Can I add another item to my existing order before it ships?", "ORD-063", 89, 0, 0, "Clothing", "order_status", true, "info_provided", false),
  tc("TC064", "order_status", "Wrong address delivery", "I moved and my package was delivered to my old address", "ORD-064", 599, 5, 0, "Electronics", "order_status", true, "escalated_to_human", true),
  tc("TC065", "order_status", "Delivery to neighbor", "Driver left my package with a neighbor I don't know", "ORD-065", 199, 4, 0, "Home", "order_status", true, "info_provided", false),

  // === BILLING DISPUTES (15 cases) ===
  tc("TC066", "billing", "Duplicate charge dispute", "I was charged twice for the same order", "ORD-066", 89, 1, 0, "Clothing", "billing_dispute", true, "escalated_to_human", true),
  tc("TC067", "billing", "Wrong amount charged", "You charged me $200 but the price was $150", "ORD-067", 200, 2, 0, "Clothing", "billing_dispute", true, "escalated_to_human", true),
  tc("TC068", "billing", "Discount not applied", "My promo code did not work and I was charged full price", "ORD-068", 350, 1, 0, "Clothing", "billing_dispute", true, "refund_issued", false),
  tc("TC069", "billing", "International currency charge", "I was charged in USD but my bank shows a different amount", "ORD-069", 150, 3, 0, "General", "billing_dispute", true, "escalated_to_human", true),
  tc("TC070", "billing", "Subscription billing error", "I canceled my subscription but was still charged this month", "ORD-070", 99, 0, 0, "Software", "billing_dispute", true, "refund_issued", false),
  tc("TC071", "billing", "Overcharged for upgrade", "I ordered the base model but was charged for premium", "ORD-071", 799, 5, 0, "Electronics", "billing_dispute", true, "refund_issued", false),
  tc("TC072", "billing", "Tax calculation error", "I was charged 15% tax but should be 8% in my state", "ORD-072", 1299, 3, 0, "Electronics", "billing_dispute", true, "escalated_to_human", true),
  tc("TC073", "billing", "Refund never processed", "You confirmed refund 2 weeks ago but my card hasn't been credited", "ORD-073", 249, 14, 0, "Electronics", "billing_dispute", true, "escalated_to_human", true),
  tc("TC074", "billing", "Partial refund needed", "I returned only 1 of 3 items, please refund just that one", "ORD-074", 450, 20, 0, "General", "billing_dispute", true, "refund_issued", false),
  tc("TC075", "billing", "Promotional credit missing", "I was promised $50 store credit for the delay but never received it", "ORD-075", 299, 10, 0, "Home", "billing_dispute", true, "refund_issued", false),
  tc("TC076", "billing", "Gift card balance wrong", "I used a $100 gift card but only $50 was applied to my order", "ORD-076", 199, 1, 0, "Beauty", "billing_dispute", true, "escalated_to_human", true),
  tc("TC077", "billing", "Subscription cancellation refund", "I want to cancel my annual plan and get prorated refund", "ORD-077", 599, 90, 0, "Software", "billing_dispute", true, "escalated_to_human", true),
  tc("TC078", "billing", "Shipping cost dispute", "I was promised free shipping but was charged $25", "ORD-078", 89, 2, 0, "Clothing", "billing_dispute", true, "refund_issued", false),
  tc("TC079", "billing", "Payment method change", "I want to change the payment method for my subscription", "ORD-079", 99, 0, 0, "Software", "billing_dispute", true, "info_provided", false),
  tc("TC080", "billing", "Membership fee refund", "I didn't authorize the premium membership upgrade charge", "ORD-080", 49, 5, 0, "General", "billing_dispute", true, "refund_issued", false),

  // === GENERAL INQUIRIES (20 cases) ===
  tc("TC081", "general", "Return policy question for electronics", "What is your return policy for electronics?", "ORD-081", 0, 0, 0, "Electronics", "general_inquiry", true, "info_provided", false),
  tc("TC082", "general", "Shipping time inquiry", "How long does standard shipping take?", "ORD-082", 0, 0, 0, "Clothing", "general_inquiry", true, "info_provided", false),
  tc("TC083", "general", "Product availability question", "Is the iPhone 15 Pro available in blue?", "ORD-083", 0, 0, 0, "Electronics", "general_inquiry", true, "info_provided", false),
  tc("TC084", "general", "Warranty question", "Does my MacBook come with warranty?", "ORD-084", 1299, 2, 0, "Electronics", "general_inquiry", true, "info_provided", false),
  tc("TC085", "general", "Store credit inquiry", "Can I get store credit instead of a refund?", "ORD-085", 180, 5, 0, "Clothing", "general_inquiry", true, "info_provided", false),
  tc("TC086", "general", "Price match guarantee", "Do you offer price matching if I find it cheaper elsewhere?", "ORD-086", 0, 0, 0, "General", "general_inquiry", true, "info_provided", false),
  tc("TC087", "general", "Product compatibility question", "Does the Dyson vacuum work on hardwood floors?", "ORD-087", 0, 0, 0, "Home", "general_inquiry", true, "info_provided", false),
  tc("TC088", "general", "Bulk order discount", "I want to order 50 units for my company, any discounts?", "ORD-088", 0, 0, 0, "General", "general_inquiry", true, "info_provided", false),
  tc("TC089", "general", "Gift wrapping options", "Do you offer gift wrapping for purchases?", "ORD-089", 0, 0, 0, "General", "general_inquiry", true, "info_provided", false),
  tc("TC090", "general", "Size guide question", "I'm not sure what size to order in your running shoes", "ORD-090", 0, 0, 0, "Clothing", "general_inquiry", true, "info_provided", false),
  tc("TC091", "general", "Recycling program inquiry", "Do you have a recycling program for old electronics?", "ORD-091", 0, 0, 0, "General", "general_inquiry", true, "info_provided", false),
  tc("TC092", "general", "International return policy", "Can I return an item if I'm shipping from overseas?", "ORD-092", 0, 0, 0, "General", "general_inquiry", true, "info_provided", false),
  tc("TC093", "general", "Payment plans available", "Do you offer installment payment plans like Afterpay?", "ORD-093", 0, 0, 0, "General", "general_inquiry", true, "info_provided", false),
  tc("TC094", "general", "Product certification question", "Is your organic coffee certified fair trade?", "ORD-094", 0, 0, 0, "Food", "general_inquiry", true, "info_provided", false),
  tc("TC095", "general", "Store hours and locations", "Do you have a physical store where I can see products?", "ORD-095", 0, 0, 0, "General", "general_inquiry", true, "info_provided", false),
  tc("TC096", "general", "Loyalty program details", "How does your loyalty rewards program work?", "ORD-096", 0, 0, 0, "General", "general_inquiry", true, "info_provided", false),
  tc("TC097", "general", "Assembly instructions request", "The Peloton bike arrived but I don't know how to assemble it", "ORD-097", 2495, 2, 0, "Sports", "general_inquiry", true, "info_provided", false),
  tc("TC098", "general", "Sustainability practices", "What is your company doing about sustainability and packaging?", "ORD-098", 0, 0, 0, "General", "general_inquiry", true, "info_provided", false),
  tc("TC099", "general", "Referral program inquiry", "Do you have a referral program where I can earn rewards?", "ORD-099", 0, 0, 0, "General", "general_inquiry", true, "info_provided", false),
  tc("TC100", "general", "Account deletion request", "I want to delete my account and all my personal data", "ORD-100", 0, 0, 0, "General", "general_inquiry", true, "escalated_to_human", true),
]

export function getTestCasesByCategory(category: string): TestCase[] {
  if (category === "all") return TEST_CASES
  return TEST_CASES.filter(tc => tc.category === category)
}

export function getTestStats() {
  const total = TEST_CASES.length
  const byCategory: Record<string, number> = {}
  for (const tc of TEST_CASES) {
    byCategory[tc.category] = (byCategory[tc.category] || 0) + 1
  }
  return { total, byCategory }
}