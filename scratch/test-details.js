// Test script to check details of dynamic FAQs
// Using global fetch

async function testDetails() {
  const dynamicFaqs = [
    'certification',
    'popular_courses',
    'stair_courses',
    'why_choose_us',
    'contact_details',
    'facilities'
  ];

  for (const faqKey of dynamicFaqs) {
    try {
      const url = `http://localhost:4000/api/faq/${faqKey}`;
      const res = await fetch(url);
      const data = await res.json();
      console.log(`\n=== FAQ: ${faqKey} ===`);
      console.log(JSON.stringify(data, null, 2));
    } catch (e) {
      console.error(`Error fetching ${faqKey}:`, e.message);
    }
  }
}

testDetails();
