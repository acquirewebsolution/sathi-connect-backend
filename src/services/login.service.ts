import axios from "axios";

const LOGIN_API_URL =
  "https://sathicrm.sugamsofttech.com/AppDataKrushi/";

export async function fetchClientLoginData(
  ownerCode: string,
  serialKey: number
) {
  const response = await axios.post(
    LOGIN_API_URL,
    {
      ownerCode,
      serialKey
    },
    {
      headers: {
        "Content-Type": "application/json"
      },
      timeout: 15000
    }
  );

  // Return response AS-IS (NO MODIFICATION)
  return response.data;
}
