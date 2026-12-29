import TextBtn from "@components/buttons/TextBtn";
import RegisterForm from "@features/auth/RegisterForm";
import axios from "axios";
import { ActionFunctionArgs, redirect, useNavigate } from "react-router-dom";

export default function RegisterPage() {
  const navigate = useNavigate();

  return (
    <div className="h-dvh w-dvw bg-background p-3 flex justify-center items-center">
      <div className="w-[500px] max-h-[90dvh] rounded-xl bg-cst-gray-700 flex flex-col p-7 overflow-y-auto">
        <span className="text-font-muted font-bold text-3xl font-nunito text-center mb-6">
          REGISTER
        </span>
        <div>
          <RegisterForm />
        </div>
        <div className="flex justify-center items-center px-2 mt-4">
          <TextBtn
            name="Already have an account..?"
            onClick={() => navigate("/login", { replace: true })}
          />
        </div>
      </div>
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export async function action({ request }: ActionFunctionArgs) {
  const data = await request.formData();

  const regData = {
    username: data.get("username"),
    displayUsername: data.get("displayUsername"),
    email: data.get("email"),
    password: data.get("password"),
    birthDate: data.get("birthDate"),
  };

  const response = await axios.post(
    "http://localhost:8081/api/auth/register",
    regData
  );

  console.log(response);

  return redirect("/login");
}
