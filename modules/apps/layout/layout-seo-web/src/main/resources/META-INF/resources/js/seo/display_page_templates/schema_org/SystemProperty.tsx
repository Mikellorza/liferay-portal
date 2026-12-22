/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayForm, {ClayInput} from '@clayui/form';
import {getSchemaOrgSystemPropertyDescription} from '@liferay/layout-js-components-web';
import React from 'react';

export default function SystemProperty({id, name}: {id: string; name: string}) {
	const descriptionId = `${id}_description`;

	return (
		<ClayForm.Group>
			<label htmlFor={id}>{name}</label>

			<ClayInput aria-describedby={descriptionId} id={id} readOnly />

			<ClayForm.Text id={descriptionId}>
				{getSchemaOrgSystemPropertyDescription(name)}
			</ClayForm.Text>
		</ClayForm.Group>
	);
}
