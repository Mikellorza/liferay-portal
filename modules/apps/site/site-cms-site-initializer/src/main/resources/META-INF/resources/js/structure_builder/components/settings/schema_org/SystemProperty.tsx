/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayList from '@clayui/list';
import {
	SchemaOrgTypeProperty,
	getSchemaOrgSystemPropertyDescription,
} from '@liferay/layout-js-components-web';
import React from 'react';

import getIndentationStyle from '../../../utils/getIndentationStyle';
import PropertyLabel from './PropertyLabel';

export default function SystemProperty({
	depth,
	property,
}: {
	depth: number;
	property: SchemaOrgTypeProperty;
}) {
	return (
		<ClayList.Item className="align-items-center py-2" flex>
			<ClayList.ItemField expand>
				<div style={getIndentationStyle(depth)}>
					<ClayList.ItemTitle>
						<PropertyLabel name={property.name} required={false} />
					</ClayList.ItemTitle>
				</div>
			</ClayList.ItemField>

			<ClayList.ItemField className="w-50">
				<ClayList.ItemText subtext>
					{getSchemaOrgSystemPropertyDescription(property.name)}
				</ClayList.ItemText>
			</ClayList.ItemField>
		</ClayList.Item>
	);
}
