// Statically load all "local" components that aren't yet in the npm package
import FieldCheckbox from './src/components/override-sdk/field/Checkbox/';
import FieldTextInput from './src/components/override-sdk/field/TextInput/';
import CheckAnswers from './src/components/custom-sdk/template/CheckAnswers/';
import ChangeLink from './src/components/custom-sdk/field/ChangeLink/';
import FieldRadioButtons from './src/components/override-sdk/field/RadioButtons/';
import TemplateDefaultForm from './src/components/override-sdk/template/DefaultForm/';
import InfraAssignmentCard from './src/components/override-sdk/infra/AssignmentCard/';
import InfraActionButtons from './src/components/override-sdk/infra/ActionButtons/';
import InfraAssignment from './src/components/override-sdk/infra/Assignment/';
import InfraFlowContainer from './src/components/override-sdk/infra/FlowContainer/';
import FieldPhone from './src/components/override-sdk/field/Phone/';
import InfraView from './src/components/override-sdk/infra/View/';
import TemplateCaseView from './src/components/override-sdk/template/CaseView/';
import Group from './src/components/override-sdk/field/Group/';
import InfraViewContainer from './src/components/override-sdk/infra/ViewContainer/';
import MimicASentence from './src/components/custom-sdk/template/MimicASentence/';
import HmrcOdxGdsInfoPanel from './src/components/custom-sdk/template/HMRC_ODX_GDSInfoPanel/';
import HmrcOdxGdsSummaryCard from './src/components/custom-sdk/template/HMRC_ODX_GDSSummaryCard/';
import HmrcOdxComplexQuestionExplanation from './src/components/custom-sdk/field/HMRC_ODX_ComplexQuestionExplanation/';
import HmrcOdxGdsTextPresentation from './src/components/custom-sdk/field/HMRC_ODX_GDSTextPresentation/';
import HmrcOdxGdsCheckAnswersPage from './src/components/custom-sdk/template/HMRC_ODX_GDSCheckAnswersPage/';
import HmrcOdxGoBackGoBack from './src/components/custom-sdk/field/HMRC_ODXGoBack_GoBack/';
import HmrcOdxGdsAssignmentLink from './src/components/custom-sdk/field/HMRC_ODX_GDSAssignmentLink/';
import Currency from './src/components/override-sdk/field/Currency/';
import SimpleTable from './src/components/override-sdk/template/SimpleTable/';
import {
  SimpleTableManual,
  HmrcOdxNavigationLink,
  AutocompleteWrapper,
  HmrcOdxGdsSectionBreak,
  TextAreaWrapper,
  DateInputWrapper,
  DefaultFormContext,
  DateErrorFormatter,
  DateErrorTargetFields,
  HmrcOdxDetails,
  HmrcOdxButton
} from 'hmrc-dxapi-components-package';
import FieldGroup from './src/components/override-sdk/designSystemExtension/FieldGroup/';
import HmrcOdxGdsSummaryList from './src/components/custom-sdk/template/HMRC_ODX_GDSSummaryList/';
import i18n from './src/samples/i18n';
import { ErrorMsgContext, ReadOnlyDefaultFormContext } from './src/components/helpers/HMRCAppContext';
import useIsOnlyField from './src/components/helpers/hooks/QuestionDisplayHooks';
import FieldGroupList from './src/components/override-sdk/designSystemExtension/FieldGroupList/';
import FieldGroupTemplate from './src/components/override-sdk/template/FieldGroupTemplate/';
import HmrcOdxGdsSummaryListRow from './src/components/custom-sdk/template/HMRC_ODX_GDSSummaryListRow';
import { AttachmentWrapper } from './src/components/override-sdk/widget/Attachment/Attachment';
/* import end - DO NOT REMOVE */

// localSdkComponentMap is the JSON object where we'll store the components that are
// found locally. If not found here, we'll look in the Pega-provided component map

const localSdkComponentMap = {
  Checkbox: FieldCheckbox,
  TextInput: FieldTextInput,
  TextArea: TextAreaWrapper,
  Date: DateInputWrapper({
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext,
    defaultFormContext: DefaultFormContext,
    isOnlyFieldHook: useIsOnlyField,
    dateErrorFormatterHelper: DateErrorFormatter,
    dateErrorTargetFieldsHelper: DateErrorTargetFields,
    errorsContext: ErrorMsgContext
  }),
  HMRC_ODX_CheckAnswers: CheckAnswers,
  HMRC_ODX_ChangeLink: ChangeLink,
  HMRC_ODX_MimicASentence: MimicASentence,
  HMRC_ODX_GDSAssignmentLink: HmrcOdxGdsAssignmentLink,
  RadioButtons: FieldRadioButtons,
  DefaultForm: TemplateDefaultForm,
  Assignment: InfraAssignment,
  AssignmentCard: InfraAssignmentCard,
  ActionButtons: InfraActionButtons,
  FlowContainer: InfraFlowContainer,
  HMRC_ODX_PhoneNumber: FieldPhone,
  View: InfraView,
  CaseView: TemplateCaseView,
  Group,
  HMRC_ODX_Details: HmrcOdxDetails,
  ViewContainer: InfraViewContainer,
  HMRC_ODX_GDSInfoPanel: HmrcOdxGdsInfoPanel,
  HMRC_ODX_GDSSummaryCard: HmrcOdxGdsSummaryCard,
  HMRC_ODX_GDSButton: HmrcOdxButton,
  HMRC_ODX_ComplexQuestionExplanation: HmrcOdxComplexQuestionExplanation,
  AutoComplete: AutocompleteWrapper({
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext,
    errorsContext: ErrorMsgContext,
    isOnlyFieldHook: useIsOnlyField,
    translationConfig: {
      translator: i18n.t.bind(i18n),
      keys: {
        ASSISTIVE_HINT: 'ASSISTIVE_HINT',
        NO_RESULTS: 'NO_RESULTS',
        NO_RESULTS_STATUS: 'NO_RESULTS_STATUS',
        GDS_ACTION_CHANGE: 'GDS_ACTION_CHANGE',
        ERROR: 'ERROR_WITH_COLON'
      }
    }
  }),
  HMRC_ODX_GDSTextPresentation: HmrcOdxGdsTextPresentation,
  HMRC_ODXGoBack_GoBack: HmrcOdxGoBackGoBack,
  HMRC_ODX_GDSCheckAnswersPage: HmrcOdxGdsCheckAnswersPage,
  Currency,
  SimpleTableManual,
  SimpleTable,
  HMRC_ODX_NavigationLink: HmrcOdxNavigationLink,
  FieldGroup,
  HMRC_ODX_GDSSummaryList: HmrcOdxGdsSummaryList,
  Attachment: AttachmentWrapper({
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext,
    errorsContext: ErrorMsgContext,
    isOnlyFieldHook: useIsOnlyField,
    translationConfig: {
      translator: i18n.t.bind(i18n),
      keys: {
        REMOVE: 'GDS_ACTION_REMOVE',
        CHANGE: 'GDS_ACTION_CHANGE',
        ERROR: 'ERROR',
        STATUSES: {
          UPLOADED: 'FILE_UPLOADED',
          UPLOADING: 'FILE_UPLOADING'
        },
        UPLOAD_PROGRESS_MESSAGE: {
          SINGLE: 'FILE_UPLOAD_PROGRESS_MESSAGE_SINGLE',
          MULTIPLE: 'FILE_UPLOAD_PROGRESS_MESSAGE'
        },
        REMOVE_STATUS_MESSAGE: 'FILE_REMOVE_STATUS_MESSAGE',
        NO_DOCUMENT_UPLOADED: 'NO_DOCUMENT_UPLOADED'
      }
    }
  }),
  FieldGroupList,
  FieldGroupTemplate,
  HMRC_ODX_SectionBreak: HmrcOdxGdsSectionBreak,
  HMRC_ODX_GDSSummaryListRow: HmrcOdxGdsSummaryListRow
  /* map end - DO NOT REMOVE */
};

export default localSdkComponentMap;
