const http = require("http");

const postData = JSON.stringify({
  message: "cho tôi xem sản phẩm dưới 100k",
});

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
    console.log("Response Status:", res.statusCode);
    console.log("Response Headers:", res.headers);
    console.log("Response Body:");
    try {
      console.log(JSON.stringify(JSON.parse(data), null, 2));
    } catch (e) {
      console.log(data);
    }
  });
});

req.on("error", (error) => {
  console.error("Error:", error);
});

req.write(postData);
req.end();
