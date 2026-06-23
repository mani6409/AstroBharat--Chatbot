// Using global fetch

async function test() {
  const endpoints = [
    '/api/menu/root',
    '/api/menu/price_category',
    '/api/menu/course_category',
    '/api/menu/select_subject',
    '/api/menu/select_tier',
    '/api/menu/crash_course_list',
    '/api/menu/stairs_list',
    '/api/menu/general_category',
    '/api/course/numerology/diploma',
    '/api/course/numerology',
    '/api/crash-courses',
    '/api/crash-course/past-life-regression-theory-plrt-crash',
    '/api/stairs',
    '/api/stairs/summary',
    '/api/stair/yantra-vidya-stair',
    '/api/faqs',
    '/api/faq/certification',
    '/api/mentors',
    '/api/institute',
    '/api/institute/placement',
    '/api/discounts'
  ];

  for (const ep of endpoints) {
    try {
      const url = `http://localhost:4000${ep}`;
      const res = await fetch(url);
      const data = await res.json();
      console.log(`\n=== GET ${ep} (Status: ${res.status}) ===`);
      if (data.type === 'error') {
        console.error('ERROR response:', data);
      } else {
        console.log('SUCCESS keys:', Object.keys(data));
        if (data.message) console.log('Message:', data.message);
      }
    } catch (e) {
      console.error(`FAILED to fetch ${ep}:`, e.message);
    }
  }
}

test();
