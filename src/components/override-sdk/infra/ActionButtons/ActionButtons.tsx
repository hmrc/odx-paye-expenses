import PropTypes from 'prop-types';
import Button from '../../../BaseComponents/Button/Button';
import { t } from 'i18next';

export default function ActionButtons(props) {
  const { arMainButtons, arSecondaryButtons, onButtonPress } = props;
  const localizedVal = PCore.getLocaleUtils().getLocaleValue;
  const localeCategory = 'Assignment';
  const contextName = PCore.getContainerUtils().getActiveContainerItemName(`${PCore.getConstants().APP.APP}/primary`);
  const containerName = PCore.getContainerUtils().getActiveContainerItemName(`${contextName}/workarea`) || contextName;
  const restrictUserActions = PCore.getStore().getState().data[containerName].caseInfo?.content?.RestrictUserActions || false;

  function _onButtonPress(sAction: string, sButtonType: string) {
    onButtonPress(sAction, sButtonType);
  }

  function renderButtonName(mButton) {
    const buttonMap = {
      'Save and continue': t('SAVE_AND_CONTINUE'),
      Continue: t('CONTINUE'),
      'Accept and send': t('ACCEPT_AND_SEND')
    };

    if (buttonMap[mButton]) {
      return buttonMap[mButton] || localizedVal(mButton, localeCategory);
    }

    return localizedVal(mButton, localeCategory);
  }

  return (
    !restrictUserActions && (
      <>
        <div className='govuk-button-group govuk-!-padding-top-4'>
          {arMainButtons.map(mButton =>
            mButton.name !== 'Hidden' ? (
              <Button
                variant='primary'
                onClick={e => {
                  e.preventDefault();
                  e.target.blur();
                  _onButtonPress(mButton.jsAction, 'primary');
                }}
                key={mButton.actionID}
                attributes={{ type: 'submit' }}
              >
                {renderButtonName(mButton.name)}
              </Button>
            ) : null
          )}
        </div>

        {arSecondaryButtons.map(sButton =>
          sButton.actionID !== 'back' && sButton.name !== 'Hidden' && sButton.name.indexOf('Save') !== -1 ? (
            <Button
              variant='link'
              onClick={e => {
                e.preventDefault();
                e.target.blur();
                _onButtonPress(sButton.jsAction, 'secondary');
              }}
              key={sButton.actionID}
              attributes={{
                type: 'link'
              }}
            >
              {localizedVal(`${sButton.name}`, localeCategory)}
            </Button>
          ) : null
        )}
      </>
    )
  );
}

ActionButtons.propTypes = {
  arMainButtons: PropTypes.array,
  arSecondaryButtons: PropTypes.array,
  onButtonPress: PropTypes.func
  // buildName: PropTypes.string
};

ActionButtons.defaultProps = {
  arMainButtons: [],
  arSecondaryButtons: []
  // buildName: null
};
