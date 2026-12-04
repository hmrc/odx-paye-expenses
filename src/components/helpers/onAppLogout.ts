import { logout } from 'hmrc-dxapi-components-package';

const onAppLogout = (actionName: string) => {
  const application = 'PAYE_Expenses';
  logout(application, actionName);
};

export default onAppLogout;
