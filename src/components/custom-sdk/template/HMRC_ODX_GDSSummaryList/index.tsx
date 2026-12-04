import { createElement, PropsWithChildren } from 'react';
import createPConnectComponent from '@pega/react-sdk-components/lib/bridge/react_pconnect';
import connectToState from '@pega/react-sdk-components/lib/components/helpers/state-utils';
import { getKeyForMappedField, mapStateToProps } from './utils';
import { PConnProps } from '@pega/react-sdk-components/lib/types/PConnProps';
import { ReadOnlyDefaultFormContext } from '../../../helpers/HMRCAppContext';
import React from 'react';

interface HmrcOdxGdsSummaryListProps extends PConnProps {
  // If any, enter additional props that only exist on this component
  NumCols: string;
  instructions: string;
}

const Child = connectToState(mapStateToProps)(props => {
  const { key, visibility, ...rest } = props;

  return createElement(createPConnectComponent(), { ...rest, key, visibility });
});

// Duplicated runtime code from React SDK
// props passed in combination of props from property panel (config.json) and run time props from Constellation
export default function HmrcOdxGdsSummaryList(props: PropsWithChildren<HmrcOdxGdsSummaryListProps>) {
  const { getPConnect } = props;
  // repoint the children because they are in a region and we need to not render the region
  // to take the children and create components for them, put in an array and pass as the
  // defaultForm kids
  const arChildren = getPConnect().getChildren()[0].getPConnect().getChildren();
  const dfChildren = arChildren?.map(kid => <Child key={getKeyForMappedField(kid)} {...kid} />);

  return (
    <ReadOnlyDefaultFormContext.Provider value={{ hasBeenWrapped: true }}>
      <dl className='govuk-summary-list'>
        {dfChildren.map((field) => {
          return <React.Fragment key={(field as any).props.label}>{field}</React.Fragment>;
        })}
      </dl>
    </ReadOnlyDefaultFormContext.Provider>
  );
}
