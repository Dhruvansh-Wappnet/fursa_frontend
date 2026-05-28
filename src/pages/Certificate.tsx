import certificate from "../assets/opportunities/Forsa_certificate.svg";

const Certificate = () => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center">
      <img
        src={certificate}
        alt="Certificate"
        className="w-screen h-screen object-contain block"
      />
    </div>
  );
};

export default Certificate;