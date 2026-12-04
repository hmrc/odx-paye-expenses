import { Utils } from '@pega/react-sdk-components/lib/components/helpers/utils';
import React, { useEffect, useState } from 'react';
import type { PConnProps } from '@pega/react-sdk-components/lib/types/PConnProps';

// FieldGroupList is one of the few components that does NOT have getPConnect.
//  So, no need to extend PConnProps
interface FieldGroupListProps extends PConnProps {
  // If any, enter additional props that only exist on this component
  items: any[] | any;
  configAlternateDesignSystem: { ShowRecordLabels: boolean };
}

export default function FieldGroupList(props: FieldGroupListProps) {
  const [key, setKey] = useState(1);

  let menuIconOverride$ = 'trash';
  if (menuIconOverride$) {
    menuIconOverride$ = Utils.getImageSrc(menuIconOverride$, Utils.getSDKStaticConentUrl());
  }

  // to force refresh the view
  async function refreshView() {
    setKey(previousKey => previousKey + 1);
  }

  useEffect(() => {
    PCore.getPubSubUtils().subscribe('forceRefreshRootComponent', refreshView, 'forceRefreshRootComponent');

    return () => PCore.getPubSubUtils().unsubscribe('forceRefreshRootComponent', 'forceRefreshRootComponent');
  }, [props.getPConnect]);

  return (
    <>
      {props.items.map(item => (
        <React.Fragment key={`${item.id}-${key}`}>
          {props.configAlternateDesignSystem?.ShowRecordLabels && <h2 className='govuk-heading-m'>{item.name}</h2>}
          {item.children}
        </React.Fragment>
      ))}
    </>
  );
}
