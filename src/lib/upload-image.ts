export const uploadImage = async (file: File) => {
  const signRes = await fetch("/api/upload/sign", {
    method: "POST",
  });

  const signData = await signRes.json();

  const formData = new FormData();

  formData.append("file", file);
  formData.append("api_key", signData.apiKey);
  formData.append("timestamp", String(signData.timestamp));
  formData.append("signature", signData.signature);
  formData.append("folder", signData.folder);

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!uploadRes.ok) {
    throw new Error("Upload ảnh thất bại");
  }

  return uploadRes.json();
};
