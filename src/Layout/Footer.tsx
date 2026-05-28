import fotterlogo from "../assets/auth/fotterlogo.svg";
import { FaTiktok } from "react-icons/fa";
import { BsTwitterX } from "react-icons/bs";
import { FaYoutube } from "react-icons/fa";
import { FaInstagram } from "react-icons/fa6";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
function Footer() {
  const { t } = useTranslation();
  return (
    <>
      <footer className="bg-primary-5 text-white ">
        <div className="2xl:w-[88%] laptop:w-[88%] laptopmain:w-[90%] w-[95%] mobilescreen:w-[100%] mdscreen:w-[100%] mx-auto">
          {" "}
          <div className="items-center   pt-[70px] mobilescreen:pt-[40px]  mobilescreen:gap-[0] gap-8 lg:gap-0 mdscreen:gap-0  flex  flex-col 2xl:flex-row lg:flex-row mdscreen:flex-col  sm:lg:flex-row justify-between ">
            {/* Logo */}
            <div className="w-[15%]  mobilescreen:mx-auto mobilescreen:pb-[40px] pb-[40px] mdscreen:border-b mobilescreen:border-b mobilescreen:border-b-white mobilescreen:flex mobilescreen:w-[100%] mobilescreen:justify-center mdscreen:flex mdscreen:w-[100%] mdscreen:justify-center">
              <img
                className="w-[85px] h-[100px] object-contain"
                src={fotterlogo}
              />
            </div>

            {/* Links */}
            <nav className="relative block 2xl:flex lg:flex mdscreen:block  2xl:gap-[70px] lg:gap-[30px] mdscreen:gap-[20px] sm:gap-[40px] mobilescreen:pt-[40px] mobilescreen:pb-[40px] lg:py-0  mdscreen:py-[40px] pb-[40px]">
              <Link to="/about-us">
                <a className="hover:underline text-lg  block text-center mb-3">
                  {t("COMMON.ABOUTUS")}
                </a>
              </Link>
              <Link to="/privacy-policy">
                <a className="hover:underline text-lg block text-center mb-3">
                  {t("COMMON.PRIVACYPOLICY")}
                </a>
              </Link>
              <Link to="/termsofuse">
                <a className="hover:underline text-lg  block text-center mb-3">
                  {t("COMMON.TERMS.OF.USE")}
                </a>
              </Link>
              <Link
                to="/faq"
                className={` ${location.pathname === "/faq" ? "font-bold " : ""
                  }`}
              >
                {" "}
                <a className="hover:underline text-lg  block text-center mb-3">
                  {t("COMMON.FAQ")}
                </a>
              </Link>
              <Link to="/contact-us">
                {" "}
                <a className="hover:underline text-lg  block text-center mb-3">
                  {t("COMMON.CONTACTUS")}
                </a>
              </Link>
            </nav>

            {/* Social Icons */}
            <div className="mobilescreen:w-[60%] mobilescreen:mx-auto mobilescreen:pt-[40px] mobilescreen:border-t mobilescreen:border-rgb(255 255 255 / 32%)   mdscreen:w-[60%] mdscreen:mx-auto mdscreen:pt-[40px] mdscreen:border-t mdscreen:border-rgb(255 255 255 / 32%) ">
              <p className="text-lg font-bold  text-center ">
                {t("COMMON.FOLLOWUS")}
              </p>
              <div className="flex items-center gap-7 extrasmall:gap-3 mt-4 mdscreen:mt-0 pt-5 mobilescreen:justify-center mdscreen:justify-center">
                <a
                  className="bg-white w-9 h-9 rounded-full text-[#1A1A66] flex items-center justify-center text-[25px]"
                  href="https://www.tiktok.com/@joinforsa"
                  target="_blank"
                >
                  <FaTiktok />
                </a>
                <a
                  className="bg-white w-9 h-9 rounded-full text-[#1A1A66] flex items-center justify-center text-[25px]"
                  href="https://x.com/JoinForsa_"
                  target="_blank"
                >
                  <BsTwitterX />
                </a>
                <a
                  className="text-[46px]"
                  href="https://www.youtube.com/@joinforsa"
                  target="_blank"
                >
                  <FaYoutube />
                </a>
                <a
                  className="bg-white w-9 h-9 rounded-lg text-[#1A1A66] flex items-center justify-center text-[25px]"
                  href="https://www.instagram.com/joinforsa?igsh=MTN6c254aW15d2ZkYw=="
                  target="_blank"
                >
                  <FaInstagram />
                </a>
              </div>
            </div>
          </div>
          {/* Copyright */}
          <div className="text-center text-base pb-[70px] mobilescreen:pt-[30px]  mdscreen:pt-[30px] relative  ">
            {t("COMMON.ALL.RIGHTS.RESERVED", { year: new Date().getFullYear() })}
          </div>
        </div>
      </footer>
    </>
  );
}

export default Footer;
