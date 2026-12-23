/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import openConfirmModal from '../modals/openConfirmModal';

export default function confirmSchemaOrgTypeChange() {
	return openConfirmModal({
		buttonLabel: Liferay.Language.get('change'),
		center: true,
		status: 'warning',
		text: Liferay.Language.get(
			'the-mappings-of-the-properties-that-also-exist-in-the-new-type-are-kept-and-the-rest-are-discarded'
		),
		title: Liferay.Language.get('change-type'),
	});
}
