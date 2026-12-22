/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {ReactNode} from 'react';

interface Props {
	fieldTypes?: string[];
	fields: {key: string; label: string; type?: string}[];
	helpMessage?: ReactNode;
	label: ReactNode;
	name: string;
	onChange?: (fieldKey?: string) => void;
	onClose?: () => void;
	selectedFieldKey?: string;
	selectedSource: {
		classNameLabel?: string;
		classTypeLabel?: string;
	};
}

export default function MappingSelector(props: Props): JSX.Element;
