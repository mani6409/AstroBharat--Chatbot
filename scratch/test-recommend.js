// scratch/test-recommend.js
async function run() {
  const payload = {
    experience: "beginner",
    goal: "side_income",
    budget: "open",
    time: "limited",
    interest: "vastu"
  };

  try {
    const res = await fetch("http://localhost:4000/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    console.log("Status:", res.status);
    console.log("Response:", JSON.stringify(data, null, 2));
  } catch (e) {
    console.error("Fetch failed:", e.message);
  }
}

run();
