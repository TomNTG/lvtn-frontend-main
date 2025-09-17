import React, {useState} from 'react';
import {CodeResponse, useGoogleLogin} from '@react-oauth/google';
import {useDispatch} from 'react-redux';
import {useHistory} from 'react-router';
import UserApi from '../../../../api/Achievement/userApi';
import {setUser} from '../../../../redux/user';
import {roles as UserRole} from '../../../../common/roles';
import {setUnAuthorized} from '../../../../redux/unAuthorized';
import {setAchievementSideBar} from '../../../../redux/achievementSideBar';
import achievementApi from '../../../../api/Achievement/achievementApi';
import {getAccessToken, getRefreshToken} from '../../../../utils/getToken';
import ReactGoogleButton from 'react-google-button';

function GoogleButton(prop: {
  setShowStudentForm: (token: string) => void;
  setShowTeacherForm: (token: string) => void;
  setWrongAuthorizing1: () => void;
  setWrongAuthorizing2: () => void;
  setUserBanned: () => void;
}) {
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const dispatch = useDispatch();
  const history = useHistory();

  const onSignInSuccess = async (
    codeResponse: Omit<
      CodeResponse,
      'error' | 'error_description' | 'error_uri'
    >,
  ) => {
    const {code} = codeResponse;
    const refresh_token = await getRefreshToken(code);
    const access_token = await getAccessToken(refresh_token);

    await handleSuccess(access_token);
  };

  const onSignInFailed = (
    errorResponse: Pick<
      CodeResponse,
      'error' | 'error_description' | 'error_uri'
    >,
  ) => {
    console.error('Login Failed:', errorResponse);
  };

  const signInWithPopup = useGoogleLogin({
    onSuccess: onSignInSuccess,
    onError: onSignInFailed,
    flow: 'auth-code',
    ux_mode: 'popup',
  });

  const performSignInWithGoogle = () => {
    setIsLoggingIn(true);
    signInWithPopup();
  };

  const handleUpdateSideBar = async () => {
    try {
      Promise.all([
        achievementApi.getAllWithFilter({limit: 10, page: 1, search: ''}, true),
        achievementApi.getAllWithFilter(
          {limit: 10, page: 1, search: ''},
          true,
          'COMPETITION',
        ),
      ])
        .then(response => {
          dispatch(setAchievementSideBar(response[0].count));
        })
        .catch(error => {
          console.error(error);
        });
    } catch (error) {
      console.error(error);
    }
  };

  const handleSuccess = async (accessToken: string) => {
    try {
      const res = await UserApi.loginGoogle(accessToken);
      if (res === 'Hệ thống chưa sẵn sàng') {
        prop.setWrongAuthorizing2();
        return;
      }
      if (res.user !== null) {
        const updatedUser = res.user;
        const newUser = {
          id: updatedUser.id,
          email: updatedUser.email,
          isRegisteredWithGoogle: updatedUser.isRegisteredWithGoogle,
          role: updatedUser.role,
          name: updatedUser.name,
          surName: updatedUser.surName,
          mssv: updatedUser.mssv,
          youthUnion: updatedUser.youthUnionId,
          isUpdatedInformation: updatedUser.isUpdatedInformation,
        };
        dispatch(setUser(newUser));
        dispatch(setUnAuthorized(false));
        if (updatedUser.role === UserRole.PARTICIPANT)
          await handleUpdateSideBar();
        if (res.isFirstTimeLogin) {
          switch (res.user.role) {
            case UserRole.PARTICIPANT:
              history.push('/thong-tin');
              break;

            default:
              history.push('/thong-tin-can-bo');
              break;
          }
        } else {
          switch (res.user.role) {
            case UserRole.PARTICIPANT:
              history.push('/de-cu');
              break;
            case UserRole.MANAGER:
              history.push('/danh-hieu');
              break;
            case UserRole.ADMIN:
              history.push('/quan-li-nguoi-dung');
              break;
            case UserRole.DEPARTMENT:
              history.push('/quan-ly-danh-hieu-cap-don-vi');
              break;
            default:
              history.push('/loi-truy-cap');
              break;
          }
        }
      } else {
        if (res.isFirstTimeLogin) {
          prop.setWrongAuthorizing1();
        } else {
          prop.setUserBanned();
        }
      }
      setIsLoggingIn(false);
    } catch (error: any) {
      console.log(error.message);
      setIsLoggingIn(false);
    }
  };

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
      <ReactGoogleButton
        label='Đăng nhập với Google'
        style={{width: '100%'}}
        // disabled={isLoggingIn}
        onClick={performSignInWithGoogle}
      />
    </div>
  );
}

export default GoogleButton;
