const http = require("http");

// Test 1: Chat with price filter
console.log("Test 1: Chat with price filter (dưới 200k)...");
const testRequest = (message) => {
  return new Promise((resolve) => {
    const postData = JSON.stringify({ message });

    const options = {
      hostname: "localhost",
      port: 3000,
      path: "/ai/chat",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(postData),
      },
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        console.log(`Status: ${res.statusCode}`);
        try {
          const result = JSON.parse(data);
          console.log(
            "Response:",
            result.response ||
              result.message ||
              JSON.stringify(result).substring(0, 500)
          );
          console.log("---\n");
        } catch (e) {
          console.log("Response:", data.substring(0, 500));
          console.log("---\n");
        }
        resolve();
      });
    });

    req.on("error", (error) => {
      console.error("Error:", error.message);
      resolve();
    });

    req.write(postData);
    req.end();
  });
};

(async () => {
  await testRequest("cho tôi xem sản phẩm dưới 200k");
  await testRequest("tôi cần áo khoác");
  await testRequest("sản phẩm bán chạy nhất");
  console.log("All tests completed!");
  process.exit(0);
})();
