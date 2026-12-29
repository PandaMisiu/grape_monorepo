import TextBtn from "@components/buttons/TextBtn";
import LoginForm from "@features/auth/LoginForm";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const navigate = useNavigate();

  return (
    <div className="h-dvh w-dvw bg-background p-3 flex justify-center items-center">
      <div className="max-h-[90dvh] rounded-md bg-cst-gray-700 flex flex-col p-7 overflow-y-auto">
        <div className="flex justify-center items-center w-96">
          <span className="text-font-muted font-bold text-3xl font-nunito text-center mb-6">
            LOGIN
          </span>
        </div>
        <div>
          <LoginForm />
        </div>
        <div className="mt-6 flex justify-center items-center">
          <TextBtn
            name="Or create an account.."
            onClick={() => navigate("/register", { replace: true })}
          />
        </div>
      </div>
    </div>
  );
}
