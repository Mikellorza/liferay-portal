/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayAlert from '@clayui/alert';
import {sub} from 'frontend-js-web';
import React from 'react';

interface Props {
	label: string;
}

export default function SchemaOrgRequiredPropertiesAlert({label}: Props) {
	return (
		<ClayAlert
			displayType="warning"
			role={null}
			title={Liferay.Language.get('map-all-required-properties')}
		>
			{`${sub(
				Liferay.Language.get(
					'without-them-entries-of-x-will-not-appear-as-rich-results'
				),
				label
			)} ${Liferay.Language.get(
				'the-json-ld-is-still-generated-with-the-properties-that-are-mapped'
			)}`}
		</ClayAlert>
	);
}
