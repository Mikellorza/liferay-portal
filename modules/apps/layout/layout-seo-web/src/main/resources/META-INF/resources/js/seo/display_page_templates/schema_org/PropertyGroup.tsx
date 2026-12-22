/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {SchemaOrgTypeProperty} from '@liferay/layout-js-components-web';
import React, {ReactNode} from 'react';

import PropertyLabel from './PropertyLabel';

export default function PropertyGroup({
	children,
	property,
	required,
}: {
	children: ReactNode;
	property: SchemaOrgTypeProperty;
	required: boolean;
}) {
	return (
		<fieldset className="mb-3">
			<legend className="font-weight-semi-bold mb-0 text-3 text-dark">
				<PropertyLabel name={property.name} required={required} />
			</legend>

			<p className="small text-secondary">{property.type}</p>

			<div className="pl-3">{children}</div>
		</fieldset>
	);
}
