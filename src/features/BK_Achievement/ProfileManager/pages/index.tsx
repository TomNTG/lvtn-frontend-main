import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CPagination,
  CRow,
  CSelect,
  CTooltip,
} from "@coreui/react";
import { useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import AchievementList from "../components/AchievementList";
import achievementApi from "../../../../api/Achievement/achievementApi";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store";
import { roles } from "../../../../common/roles";
import InputSearch from "../../../../common/InputFilterSearch";
import CIcon from "@coreui/icons-react";
import { freeSet } from "@coreui/icons";
import UserApi from "../../../../api/Achievement/userApi";
import Achievement from "../../../../types/Achievement";

interface Filters {
  limit: number;
  page: number;
  search: string;
}

function ProfileManagePage() {
  const [achievementList, setAchievementList] = useState<Achievement[]
  >([]);
  const [filters, setFilters] = useState<Filters>({ limit: 10, page: 1, search: "" });
  const [count, setCount] = useState(1);

  const history = useHistory();
  const user = useSelector((state: RootState) => state.user);
  console.log("🚩 ~ file: index.tsx:38 ~ user:", user);

  useEffect(() => {
    const verifyLogin = async () => {
      try {
        await UserApi.verifyLogin();
      } catch {
        history.push("/login");
      }
    };

    const fetchAchievements = async () => {
      try {
        const { data, count } = await achievementApi.getAllWithFilter(filters, false);
        setAchievementList(data);
        setCount(count);
      } catch (error: any) {
        if (error?.response?.status !== 401) {
          console.error("Error fetching achievements:", error);
          history.push("/loi-truy-cap");
        }
      }
    };

    if (user.role === roles.DEPARTMENT) {
      fetchAchievements();
    } else {
      verifyLogin();
      if (user.id !== 0) {
        history.push("/loi-truy-cap");
      }
    }
  }, [filters, history, user.role, user.id]);

  const handleChangeSearch = (formValue: { text: string }) => {
    setFilters({ ...filters, page: 1, search: formValue.text });
  };

  const handleLimitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters({ ...filters, limit: +e.currentTarget.value });
  };

  const handlePageChange = (page: number) => {
    setFilters({ ...filters, page });
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard>
          <CCardHeader>
            <strong>DANH SÁCH CÁC DANH HIỆU</strong>
          </CCardHeader>
          <CCardBody>
            <CRow className="mb-2">
              <CCol sm="4" className="d-flex align-items-center">
                <CTooltip content="Tên danh hiệu/giải thưởng">
                  <CIcon className="mr-1" size="lg" content={freeSet.cilFilter} />
                </CTooltip>
                <InputSearch onSubmit={handleChangeSearch} />
              </CCol>

              <CCol sm="5" className="d-flex justify-content-end align-items-center">
                <div>Số lượng/ trang:</div>
                <CSelect
                  value={filters.limit.toString()}
                  style={{ width: "80px", float: "right", margin: "0 10px" }}
                  onChange={handleLimitChange}
                >
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                </CSelect>
              </CCol>
            </CRow>

            <AchievementList
              achievementList={achievementList}
              handleChangeSearch={handleChangeSearch}
            />

            <div className="mt-2 d-flex justify-content-center">
              <CPagination
                activePage={filters.page}
                className="align-middle text-center"
                pages={Math.ceil(count / filters.limit)}
                onActivePageChange={handlePageChange}
              />
            </div>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default ProfileManagePage;
