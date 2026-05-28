import logo from "../../../assets/auth/logo_white.svg";
import qr from "../../../assets/auth/qr.png";
import Trophy from "../../../assets/auth/Trophy_perspective.svg";
import { useTranslation } from "react-i18next";
function AchivmentReport() {
  const { t } = useTranslation();
  const courses = [
    { number: 13, name: "Course Name", year: 2025 },
    { number: 13, name: "Course Name", year: 2025 },
    { number: 13, name: "Course Name", year: 2025 },
    { number: 5, name: "Course Name", year: 2025 },
    { number: 5, name: "Course Name", year: 2025 },
    { number: 7, name: "Course Name", year: 2025 },
    { number: 8, name: "Course Name", year: 2025 },
    { number: 9, name: "Course Name", year: 2025 },
    { number: 10, name: "Course Name", year: 2025 },
    { number: 12, name: "Course Name", year: 2025 },
    { number: 13, name: "Course Name", year: 2025 },
  ];
  return (
    <div className=" bg-white shadow-md rounded-lg">
      {/* Header */}
      <div className="flex justify-between items-center h-[100px] bg-[#29246DD9] lg:px-[100px] md:px-[80px] 2xl:px-5 px-3">
        <h1 className="2xl:text-[46px] md:text-3xl text-3xl  font-bold text-white xss:text-2xl">
          {t("COMMON.ACHIVMENT.REPORT")}
        </h1>
        <img src={logo} className="lg:w-[200px] w-[150px]" />
      </div>

      {/* Name */}
      <div className="text-center lg:py-[45px] py-8 flex justify-center">
        <p className="2xl:text-[46px] md:text-4xl text-3xl text-primary-5 font-bold pb-5  border-b border-primary-5 w-max">
          Hind Aljasser
        </p>
      </div>

      {/* Table */}
      <div className="2xl:px-32 lg:px-20 md:px-14 2xl:px-5 px-3">
        <h3 className="2xl:text-[50px] md:text-4xl text-4xl  font-bold text-primary-5 pb-10">
          {t("COMMON.COURSES")}
        </h3>
        <div className=" overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="bg-[#FC955587]">
                <th className="px-4 py-2 text-left text-[#181822CC] font-semibold text-xl">
                  {t("COMMON.NUMBER")}
                </th>
                <th className="px-4 py-2 text-left text-[#181822CC] font-semibold text-xl">
                  {t("COMMON.COURSES.NAME")}
                </th>
                <th className="px-4 py-2 text-left text-[#181822CC] font-semibold text-xl">
                  {t("COMMON.YEAR")}
                </th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? "" : "bg-gray-50"}>
                  <td className="border-t px-4 py-2">{c.number}</td>
                  <td className="border-t px-4 py-2">{c.name}</td>
                  <td className="border-t px-4 py-2">{c.year}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer */}
      <div className="px-20  pt-[50px] lg:flex md:flex flex xss:flex-col gap-4 items-center justify-between">
        <img
          src={qr}
          alt="QR code"
          className="2xl:w-[150px] md:w-[150px] w-[100px]"
        />
        <span className="text-center font-bold text-3xl text-primary-5 mobilescreen:text-center">
          {t("COMMON.COURSE.FOOTTER.TITLE")}
        </span>
        <div>
          {/* Trophy icon */}
          <img src={Trophy} className="2xl:w-[150px] md:w-[150px] w-[100px]" />
        </div>
      </div>
    </div>
  );
}

export default AchivmentReport;
