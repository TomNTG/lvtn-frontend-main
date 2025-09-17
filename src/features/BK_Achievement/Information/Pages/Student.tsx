import {
  CButton,
  CCallout,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CCollapse,
  CContainer,
  CRow,
} from "@coreui/react";
import { FastField, Field, Form, Formik } from "formik";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router";
import DepartmentApi from "../../../../api/Achievement/departmentApi";
import UserApi from "../../../../api/Achievement/userApi";
import CinputField from "../../../../common/input/CInput";
import CselectField from "../../../../common/input/Cselect";
import { setUser } from "../../../../redux/user";
import Department from "../../../../types/Department";
import * as yup from "yup";
import ReactSelect from "../../../../common/input/Cselect/reactSelect";
import InputDatePicker from "../../../../common/input/CInput/InputDatePicker";
import Toaster from "../../../../common/toast";
import { RootState } from "../../../../store";
import ErrToaster from "../../../../common/toast/LoginErrorToast";
import moment from "moment";
import { roles } from "../../../../common/roles";
import ImageAvatar from "../../../../assets/images/avatar.jpg";

// Validation schema using Yup
const validationSchema = yup.object().shape({
  mssv: yup
    .string()
    .typeError("Bắt buộc nhập")
    .required("Bắt buộc nhập")
    .trim("Không được để khoảng trắng 2 đầu")
    .strict(true)
    .max(50, "Không được vượt quá 50 ký tự"),
  surname: yup
    .string()
    .typeError("Bắt buộc nhập")
    .required("Bắt buộc nhập")
    .trim("Không được để khoảng trắng 2 đầu")
    .strict(true)
    .max(50, "Không được vượt quá 50 ký tự"),
  name: yup
    .string()
    .typeError("Bắt buộc nhập")
    .required("Bắt buộc nhập")
    .trim("Không được để khoảng trắng 2 đầu")
    .strict(true)
    .max(20, "Không được vượt quá 20 ký tự"),
  emailPersonal: yup
    .string()
    .typeError("Bắt buộc nhập")
    .required("Bắt buộc nhập")
    .trim("Không được để khoảng trắng 2 đầu")
    .strict(true)
    .email("Bắt buộc là email")
    .max(50, "Không được vượt quá 50 ký tự"),
  department: yup.string().required("Bắt buộc nhập").nullable(true),
  phone: yup
    .string()
    .matches(/^[0-9]{10}$/, "Chỉ được nhập số và phải đủ 10 số")
    .nullable(),
  CMND: yup
    .string()
    .trim("Không được để khoảng trắng 2 đầu")
    .strict(true)
    .max(50, "Không được vượt quá 50 ký tự")
    .nullable(),
  nation: yup
    .string()
    .trim("Không được để khoảng trắng 2 đầu")
    .strict(true)
    .max(50, "Không được vượt quá 50 ký tự")
    .nullable(),
  religion: yup
    .string()
    .trim("Không được để khoảng trắng 2 đầu")
    .strict(true)
    .max(50, "Không được vượt quá 50 ký tự")
    .nullable(),
  homeTown: yup
    .string()
    .trim("Không được để khoảng trắng 2 đầu")
    .strict(true)
    .max(100, "Không được vượt quá 100 ký tự")
    .nullable(),
  resident: yup
    .string()
    .trim("Không được để khoảng trắng 2 đầu")
    .strict(true)
    .max(100, "Không được vượt quá 100 ký tự")
    .nullable(),
  placeUnion: yup
    .string()
    .trim("Không được để khoảng trắng 2 đầu")
    .strict(true)
    .max(100, "Không được vượt quá 100 ký tự")
    .nullable(),
  placeCommunistParty: yup
    .string()
    .trim("Không được để khoảng trắng 2 đầu")
    .strict(true)
    .max(100, "Không được vượt quá 100 ký tự")
    .nullable(),
});

interface Props {
  token: string;
}

const Student: React.FC<Props> = ({ token }) => {
  const [depData, setDepData] = useState<Department[]>([]);
  const [isErrToast, setIsErrToast] = useState(false);
  const [data, setData] = useState<any>(null);
  const [userDepdata, setUserDepdata] = useState<any>(null);
  const [collapseDepartment, setCollapseDepartment] = useState(true);
  const [collapseUser, setCollapseUser] = useState(true);
  const [isToast, setIsToast] = useState(false);

  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);
  const history = useHistory();

  // Fetch initial data
  useEffect(() => {
    const verifyLogin = async () => {
      try {
        await UserApi.verifyLogin();
      } catch {
        history.push("/login");
      }
    };

    const getDepData = async () => {
      const data = await DepartmentApi.getAll();
      setDepData(data);
    };

    async function getData() {
      if (user.id) {
        const fetchData = await UserApi.getUserInfo(user.id.toString());
        setData(fetchData);
        const FetchDepData = await UserApi.getUserDepartmentAndYouthUnion(
          user.id.toString()
        );
        setUserDepdata(FetchDepData);
      }
    }

    if ([roles.PARTICIPANT].includes(user.role)) {
      getData();
      getDepData();
    } else {
      verifyLogin();
      if (user.id !== 0) {
        history.push("/loi-truy-cap");
      }
    }
  }, [token, user.id, user.role, history]);

  // Prepare initial values for the form
  const getInitialValues = () => ({
    name: user.name || "",
    email: user.email || "",
    mssv: user.mssv || "",
    surname: user.surName || "",
    CMND: data?.CMND || "",
    phone: data?.phone || "",
    homeTown: data?.homeTown || "",
    gender: data?.gender || "",
    religion: data?.religion || "",
    nation: data?.nation || "",
    resident: data?.resident || "",
    birthday: data?.birthday ? moment(data.birthday).toDate() : undefined,
    dateAtUnion: data?.dateAtUnion
      ? moment(data.dateAtUnion).toDate()
      : undefined,
    dateAtCommunistParty: data?.dateAtCommunistParty
      ? moment(data.dateAtCommunistParty).toDate()
      : undefined,
    studentAssociation: data?.studentAssociation
      ? moment(data.studentAssociation).toDate()
      : undefined,
    placeCommunistParty: data?.placeCommunistParty || "",
    placeUnion: data?.placeUnion || "",
    emailPersonal: data?.emailPersonal || "",
    department: userDepdata?.department?.id || "",
    youthBranch: userDepdata?.youthUnion?.id || "",
  });

  let defaultDate = new Date('1970-01-01');

  // Handle form submission
  const handleSubmit = async (values: any, actions: any) => {
    const info = {
      id: data.id,
      CMND: values.CMND || "",
      phone: values.phone || "",
      homeTown: values.homeTown || "",
      religion: values.religion || "",
      nation: values.nation || "",
      gender: values.gender || "",
      resident: values.resident || "",
      birthday: values.birthday || defaultDate,
      dateAtUnion: values.dateAtUnion || defaultDate,
      dateAtCommunistParty: values.dateAtCommunistParty || defaultDate,
      placeCommunistParty: values.placeCommunistParty || null,
      placeUnion: values.placeUnion || null,
      emailPersonal: values.emailPersonal,
      studentAssociation: values.studentAssociation || null,
    };

    const senduser = {
      id: user.id,
      mssv: values.mssv || null,
      youthUnionId: null,
      updateAt: new Date(),
      department: values.department || null,
      name: values.name || null,
      surName: values.surname || null,
      isUpdatedInformation: true,
    };

    actions.setSubmitting(true);
    try {
      const updatedUser = await UserApi.updateUser(senduser, info);
      const newUser = {
        ...user,
        name: updatedUser.name,
        mssv: updatedUser.mssv,
        youthUnion: updatedUser.youthUnionId,
        surName: updatedUser.surName,
        isUpdatedInformation: true,
      };
      dispatch(setUser(newUser));
      setIsToast(true);
      setTimeout(() => {
        if (user.role === roles.PARTICIPANT) {
          history.push("/de-cu");
        }
      }, 1000);
    } catch (e: any) {
      console.log(e.message);
      setIsErrToast(true);
    }
    actions.setSubmitting(false);
  };

  return (
    <>
      {user.id !== 0 && (
        <CContainer style={{ backgroundColor: "white" }}>
          <CRow>
            <CCol sm="3" className="pt-3">
              <UserProfile user={user} />
            </CCol>
            <CCol sm="9" className="mt-3">
              <Formik
                initialValues={getInitialValues()}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}
                enableReinitialize
              >
                {(formikProps) => (
                  <Form>
                    <CalloutNotification user={user} />
                    <PersonalInformation
                      formikProps={formikProps}
                      collapseUser={collapseUser}
                      setCollapseUser={setCollapseUser}
                      user={user}
                    />
                    <DepartmentInformation
                      formikProps={formikProps}
                      depData={depData}
                      collapseDepartment={collapseDepartment}
                      setCollapseDepartment={setCollapseDepartment}
                      user={user}
                    />
                    <SubmitButton
                      isSubmitting={formikProps.isSubmitting}
                      isValid={formikProps.isValid}
                    />
                  </Form>
                )}
              </Formik>
            </CCol>
          </CRow>
          <Toaster isShow={isToast} />
          <ErrToaster isShow={isErrToast} />
        </CContainer>
      )}
    </>
  );
};

// Refactored Component: UserProfile
const UserProfile = ({ user }: { user: any }) => (
  <div className="d-flex flex-column align-items-center text-center p-3 py-5">
    <img
      className="rounded-circle mt-5"
      width="150px"
      alt="avatar"
      src={ImageAvatar}
    />
    <span className="font-weight-bold">
      {user.surName} {user.name}
    </span>
    <span className="text-black-50">{user.email}</span>
  </div>
);

// Refactored Component: CalloutNotification
const CalloutNotification = ({ user }: { user: any }) => (
  <CCallout color={user.isUpdatedInformation ? "info" : "danger"} className="bg-white">
    <small className="text-muted">Lưu ý</small>
    <br />
    <strong className="h5">
      {user.isUpdatedInformation
        ? "Nếu muốn thay đổi các thông tin có chữ IN ĐẬM xin vui lòng liên hệ quản trị hệ thống để được quyền cập nhật lại."
        : "Các thông tin có chữ IN ĐẬM sẽ không thể thay đổi hoặc chỉnh sửa sau lần cập nhật thông tin lần đầu tiên"}
      <hr />
    </strong>
  </CCallout>
);

// Refactored Component: PersonalInformation
const PersonalInformation = ({
  formikProps,
  collapseUser,
  setCollapseUser,
  user,
}: any) => (
  <CCard>
    <CCardHeader color="light">
      <CButton
        block
        className="text-left m-0 p-0"
        onClick={() => setCollapseUser(!collapseUser)}
      >
        <h4>Thông tin cá nhân</h4>
      </CButton>
    </CCardHeader>
    <CCollapse show={collapseUser}>
      <CCardBody>
        <CRow>
          {/* Personal Information Fields */}
          <CCol sm="8">
            <FastField
              name="surname"
              component={CinputField}
              placeholder="Nguyễn Văn..."
              label="Họ và tên đệm"
              bold={true}
              required="*"
              disabled={user.isUpdatedInformation}
            />
          </CCol>
          <CCol sm="4">
            <FastField
              name="name"
              component={CinputField}
              placeholder="A"
              bold={true}
              required="*"
              label="Tên"
              disabled={user.isUpdatedInformation}
            />
          </CCol>
          <CCol sm="8">
            <FastField
              name="emailPersonal"
              component={CinputField}
              placeholder="abcXYZ@gmail.com"
              label="Email cá nhân"
              required="*"
            />
          </CCol>
          <CCol sm="4">
            <FastField
              name="mssv"
              component={CinputField}
              placeholder="..."
              bold={true}
              required="*"
              label="Mã số sinh viên"
              disabled={user.isUpdatedInformation}
            />
          </CCol>
          {/* More fields */}
          <CCol sm="6">
            <FastField
              name="phone"
              component={CinputField}
              placeholder="08..."
              required="*"
              label="Số điện thoại di động"
            />
          </CCol>
          <CCol sm="2">
            <FastField
              name="gender"
              component={CselectField}
              values={[
                { value: "", name: "Vui lòng chọn" },
                { value: "Male", name: "Nam" },
                { value: "Female", name: "Nữ" },
                { value: "Other", name: "Khác" },
              ]}
              label="Giới tính"
            />
          </CCol>
          <CCol sm="4">
            <FastField
              name="birthday"
              component={InputDatePicker}
              placeholder="Ngày/Tháng/Năm"
              maxDate={moment().toDate()}
              label="Ngày sinh"
            />
          </CCol>
          {/* Add more fields as necessary */}
        </CRow>
      </CCardBody>
    </CCollapse>
  </CCard>
);

// Refactored Component: DepartmentInformation
const DepartmentInformation = ({
  formikProps,
  depData,
  collapseDepartment,
  setCollapseDepartment,
  user,
}: any) => (
  <CCard>
    <CCardHeader color="light">
      <CButton
        block
        className="text-left m-0 p-0"
        onClick={() => setCollapseDepartment(!collapseDepartment)}
      >
        <h4>Thông tin Đơn vị</h4>
      </CButton>
    </CCardHeader>
    <CCollapse show={collapseDepartment}>
      <CCardBody>
        <CRow>
          <CCol sm="6">
            <Field
              name="department"
              component={ReactSelect}
              disabled={user.isUpdatedInformation}
              values={depData.map((item: Department) => ({
                value: item.id,
                label: item.name,
              }))}
              label="Đơn vị"
              bold={true}
              required="*"
            />
          </CCol>
          <CCol sm="6">
            <FastField
              name="placeUnion"
              component={CinputField}
              placeholder="Trường THPT....- tỉnh..."
              label="Nơi vào Đoàn"
            />
          </CCol>
          <CCol sm="6">
            <FastField
              name="dateAtUnion"
              component={InputDatePicker}
              placeholder="Ngày/Tháng/Năm"
              maxDate={moment().toDate()}
              label="Ngày vào Đoàn"
              type="Date"
            />
          </CCol>
          <CCol sm="6">
            <FastField
              name="dateAtCommunistParty"
              component={InputDatePicker}
              label="Ngày vào Đảng"
              placeholder="Ngày/Tháng/Năm"
              maxDate={moment().toDate()}
              type="Date"
            />
          </CCol>
          <CCol sm="6">
            <FastField
              name="placeCommunistParty"
              component={CinputField}
              placeholder="Trường THPT....- tỉnh..."
              label="Nơi vào Đảng"
            />
          </CCol>
          <CCol sm="6">
            <FastField
              name="studentAssociation"
              component={InputDatePicker}
              label="Ngày vào Hội sinh viên"
              placeholder="Ngày/Tháng/Năm"
              maxDate={moment().toDate()}
              type="Date"
            />
          </CCol>
        </CRow>
      </CCardBody>
    </CCollapse>
  </CCard>
);

// Refactored Component: SubmitButton
const SubmitButton = ({ isSubmitting, isValid }: any) => (
  <CButton
    color="primary"
    type="submit"
    style={{ float: "right", marginBottom: "30px" }}
    disabled={isSubmitting || !isValid}
    onDoubleClick={(e) => e.preventDefault()}
  >
    Xác nhận
  </CButton>
);

export default Student;
