async function request(url, options) {
  let res;
  try {
    res = await fetch(url, options);
  } catch {
    throw new Error("Cannot reach the server. Make sure it is running.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
}

const jsonOptions = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export function issueBooks(payload) {
  return request("/api/loans", jsonOptions("POST", payload));
}

export function returnLoan(id) {
  return request(`/api/loans/${id}/return`, { method: "PATCH" });
}

export function addMember(payload) {
  return request("/api/members", jsonOptions("POST", payload));
}

export function deleteMember(id) {
  return request(`/api/members/${id}`, { method: "DELETE" });
}

export default request;
