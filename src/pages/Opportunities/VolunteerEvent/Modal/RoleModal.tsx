import { FiEdit } from "react-icons/fi"; // Import icons
import Table from "../../../../components/Table";
import { RiDeleteBin5Fill } from "react-icons/ri";
import { useTranslation } from "react-i18next";

function RoleModal() {
  const { t } = useTranslation();

  const columns = [
    { label: t("COMMON.ROLE"), key: "role" },
    { label: t("COMMON.INSTRUCTION"), key: "Instruction" },
    { label: t("COMMON.NEEDED"), key: "Needed" },
    { label: t("COMMON.ACTION"), key: "Action" },
  ];

  const data = [
    {
      id: 1,
      role: "Volunteer",
      Instruction: "Help in tree plantation",
      Needed: "5",
    },
  ];

  return (
    <>
      <div className="pb-16">
        <Table
          columns={columns}
          data={data}
          renderCell={(column, rowData) => {
            if (column.key === "Action") {
              return (
                <div className="flex items-center gap-4">
                  <button className="text-primary-5 cursor-pointer">
                    <FiEdit size={24} />
                  </button>
                  <button className="text-primary-5 cursor-pointer">
                    <RiDeleteBin5Fill size={24} />
                  </button>
                </div>
              );
            }
            return (
              <span
                className={
                  column.key === "Needed"
                    ? "text-primary-4 h-[27px] w-[50px] rounded-xl text-center block border border-primary-5/10 bg-primary-5/10"
                    : ""
                }
              >
                {rowData[column.key] ?? "-"}
              </span>
            );
          }}
        />
      </div>
    </>
  );
}

export default RoleModal;
