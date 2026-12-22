/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayList from '@clayui/list';
import {SchemaOrgTypeProperty} from '@liferay/layout-js-components-web';
import React from 'react';

import getIndentationStyle from '../../../utils/getIndentationStyle';
import PropertyLabel from './PropertyLabel';

export default function PropertyGroup({
	depth,
	nameId,
	property,
	required,
}: {
	depth: number;
	nameId: string;
	property: SchemaOrgTypeProperty;
	required: boolean;
}) {
	return (
		<ClayList.Item header>
			<div style={getIndentationStyle(depth)}>
				<ClayList.ItemTitle className="mt-0">
					<label className="mb-0">
						<PropertyLabel
							id={nameId}
							name={property.name}
							required={required}
						/>
					</label>
				</ClayList.ItemTitle>

				<ClayList.ItemText className="mt-1" subtext>
					{property.type}
				</ClayList.ItemText>
			</div>
		</ClayList.Item>
	);
}
