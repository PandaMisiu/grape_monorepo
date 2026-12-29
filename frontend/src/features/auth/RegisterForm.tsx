import { useNavigate } from "react-router-dom";
import { useState } from "react";
import PrimaryBtn from "@components/buttons/PrimaryBtn";
import InputField from "@components/general/InputField";
import { register } from "@services/authService";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import RequiredStar from "@components/general/RequiredStar";
import dayjs, { Dayjs } from "dayjs";
import { useDispatch } from "react-redux";

export default function RegisterForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [username, setUsername] = useState<string>("");
  const [displayUsername, setDisplayUsername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [birthDate, setBirthDate] = useState<string>("");

  return (
    <form className="flex flex-col gap-y-2">
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <div className="flex flex-col gap-y-2 mb-3">
          <div className="flex gap-x-2">
            <InputField
              type="text"
              label="USERNAME"
              name="username"
              required={true}
              onChange={(event) => setUsername(event.target.value)}
            />
            <InputField
              type="text"
              label="DISPLAY USERNAME"
              name="displayUsername"
              required={true}
              onChange={(event) => setDisplayUsername(event.target.value)}
            />
          </div>
          <InputField
            type="text"
            label="E-MAIL"
            name="email"
            required={true}
            onChange={(event) => setEmail(event.target.value)}
          />
          <div className="flex gap-x-2">
            <InputField
              type="password"
              label="PASSWORD"
              name="password"
              required={true}
              onChange={(event) => setPassword(event.target.value)}
            />
            <InputField
              type="password"
              label="CONFIRM PASSWORD"
              name="passwordConfirm"
              required={true}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </div>
          <div className="w-full font-nunito text-font-primary">
            <label className="block text-sm font-semibold mb-1">
              {"BIRTH DATE "}
              <RequiredStar />
            </label>
            <DatePicker
              value={birthDate ? dayjs(birthDate) : null}
              onChange={(date: Dayjs | null) => {
                setBirthDate(date ? date.format("YYYY-MM-DD") : "");
              }}
              slotProps={{
                textField: {
                  InputProps: {
                    className:
                      "bg-cst-gray-800 rounded-md h-11 px-3 text-base font-nunito text-font-primary placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all",
                    sx: {
                      color: "white",
                      paddingLeft: "12px",
                      "& .MuiSvgIcon-root": {
                        color: "white",
                      },
                    },
                  },
                  variant: "standard",
                  fullWidth: true,
                },
                popper: {
                  sx: {
                    "& .MuiPaper-root": {
                      backgroundColor: "#343a40",
                      color: "white",
                      borderRadius: "0.5rem",
                      padding: "0.5rem",
                    },
                    "& .MuiPickersDay-root": {
                      color: "white",
                    },
                    "& .MuiPickersDay-root.Mui-selected": {
                      backgroundColor: "#006652",
                      color: "white",
                    },
                    "& .MuiPickersDay-root:hover": {
                      backgroundColor: "#007a5e",
                    },
                    "& .MuiTypography-root": {
                      color: "white",
                    },
                    "& .MuiIconButton-root": {
                      color: "white",
                    },
                  },
                },
              }}
            />
          </div>
        </div>

        <PrimaryBtn
          type="submit"
          name="Register"
          onClick={(event) =>
            register(
              event,
              username,
              displayUsername,
              email,
              password,
              confirmPassword,
              birthDate,
              dispatch,
              navigate
            )
          }
        />
      </LocalizationProvider>
    </form>
  );
}
