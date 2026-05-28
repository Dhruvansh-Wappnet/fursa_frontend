import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import "react-quill/dist/quill.snow.css";
import ScrollToTop from "../components/ScrollToTop";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { clearTimeSlots } from "../store/timeSlotsSlice";
import { clearRoleModal } from "../store/roleModalSlice";
 
const MainLayout = () => {
    const location = useLocation();
    const dispatch = useDispatch()
    useEffect(() => {
      if(location.pathname != "/event-form") {
        dispatch(clearTimeSlots())
      }
    },[location.pathname])

     useEffect(() => {
      if(location.pathname != "/volunteer-form" && location.pathname != "/volunteerlist") {
        dispatch(clearRoleModal())
      }
    },[location.pathname])
  
  return (
    <>
      <Header />

      <main className="main-section">
        <ScrollToTop />
        <Outlet /> {/* This will render all pages dynamically */}
      </main>
      <Footer />
    </>
  );
};
 
export default MainLayout;
 
 