import Banner from "../Homepage/Banner";
import AboutForsa from "./AboutForsa";
import WhyForsa from "../Homepage/WhyForsa";
import Founders from "./Founders";
import HowForsaWork from "./HowForsaWork";

function index() {
  return (
    <>
      <Banner />

      <AboutForsa />
      <WhyForsa />
      <Founders />
      <HowForsaWork />
    </>
  );
}

export default index;
