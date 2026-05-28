import Banner from "./Banner";
import Sponsors from "./Sponsors";
import Volunteercontributions from "./Volunteercontributions";
import WhyForsa from "./WhyForsa";
import Volunteer from "./Volunteer";
import LearnServe from "./LearnServe";
import Shareidea from "./Shareidea";
import Events from "./Events";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";

function index() {
  const { user } = useSelector((state: RootState) => state.auth);
  if (user?.user_type) {
    return (
      <>
        <div className="organizehome">
          <Banner />
          <Sponsors />
          <Volunteer />
          <Volunteercontributions />
          <LearnServe />
          <Shareidea />
          <Events />
        </div>
      </>
    );
  } else {
    return (
      <>
        <Banner />
        <div className="organizehomes">
          <Sponsors />
        </div>
        <WhyForsa />
        <Volunteer />
        <Volunteercontributions />
        <LearnServe />
        <Shareidea />
        <Events />
      </>
    );
  }
}

export default index;
