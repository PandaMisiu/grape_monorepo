import axios from "axios";
import { getAccessToken } from "./tokenService";

export async function validateToken() {
  try {
    const response = await axios.get(
      "http://localhost:8081/api/auth/validate",
      {
        params: {
          token: getAccessToken(),
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error during authentication:", error);
    return null;
  }
}

export function validateAnyName(name: string): boolean {
  if (!name) return false;
  const regex = /^[a-zA-Z0-9\-&*#%^@_.]{1,50}$/;
  return regex.test(name);
}

export function validatePassword(password: string): boolean {
  if (!password) return false;
  const regex =
    /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,40}$/;
  return regex.test(password);
}

export function validateEmail(email: string): boolean {
  if (!email) return false;
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return regex.test(email);
}

export function validateBirthDate(birthDate: string): boolean {
  if (!birthDate) return false;

  const birthDateObj = new Date(birthDate);
  if (isNaN(birthDateObj.getTime())) return false;

  const today = new Date();
  const minAgeDate = new Date();
  minAgeDate.setFullYear(today.getFullYear() - 13);

  return birthDateObj <= minAgeDate;
}

export function IsJsonString(message: string) {
  try {
    JSON.parse(message);
  } catch (error) {
    console.error(error);
    return false;
  }
  return true;
}
