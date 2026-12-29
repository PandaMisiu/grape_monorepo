import { OrbitProgress } from "react-loading-indicators";

export default function LoadingPage() {
  return (
    <div className="w-dvw h-dvh bg-cst-gray-700 flex justify-center items-center font-nunito">
      <OrbitProgress color="#adb5bd" size="medium" />
    </div>
  );
}
