/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayList from '@clayui/list';
import React from 'react';

import {SchemaOrgTypeProperty} from '../../../types/SchemaOrgType';
import getIndentationStyle from '../../../utils/getIndentationStyle';
import PropertyLabel from './PropertyLabel';

const SYSTEM_PROPERTY_DESCRIPTIONS: Record<string, string> = {
	author: Liferay.Language.get(
		'this-value-is-generated-from-the-author-of-the-entry'
	),
	dateModified: Liferay.Language.get(
		'this-value-is-generated-from-the-last-modified-date'
	),
	datePublished: Liferay.Language.get(
		'this-value-is-generated-from-the-publish-date'
	),
	inLanguage: Liferay.Language.get(
		'this-value-is-generated-from-the-language-of-the-entry'
	),
	url: Liferay.Language.get(
		'this-value-is-generated-from-the-default-display-page'
	),
};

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
					{SYSTEM_PROPERTY_DESCRIPTIONS[property.name] ??
						Liferay.Language.get(
							'this-value-is-generated-automatically'
						)}
				</ClayList.ItemText>
			</ClayList.ItemField>
		</ClayList.Item>
	);
}
