import { useSelector } from "react-redux"
import { RootState } from "../../store/store";
import VolunteerAccountInformation from "./VolunteerProfile/VolunteerAccountInformation";
import OrganizerAccountInformation from "./OrganizerProfile/OrganizerAccountInformation";

function AccountInformationIndex() {
     const { user } = useSelector((state: RootState) => state.auth);
      const userType = user?.user_type;
    if(userType === "volunteer"){
        return <VolunteerAccountInformation />
    }else{
        return <OrganizerAccountInformation />
    }
}

export default AccountInformationIndex
