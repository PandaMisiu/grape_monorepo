import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useDispatch } from "react-redux";
import PrimaryBtn from "@components/buttons/PrimaryBtn";
import InputField from "@components/general/InputField";
import { login } from "@services/authService";

export default function LoginForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login({ username, password }, { dispatch, navigate });
  };

  return (
    <form className="flex flex-col gap-y-10" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-y-2">
        <InputField
          type="text"
          label="USERNAME"
          name="username"
          required
          onChange={(event) => setUsername(event.target.value)}
        />
        <InputField
          type="password"
          label="PASSWORD"
          name="password"
          required
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      <PrimaryBtn type="submit" name="Login" onClick={handleSubmit} />
    </form>
  );
}
