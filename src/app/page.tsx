import Dashboard from "./Dashboard";
import course from "../../luma/app/src/main/assets/course.json";
export default function Home() {
  return <Dashboard lessons={course.lessons} />;
}
