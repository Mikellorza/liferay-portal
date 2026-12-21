/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayForm, {ClayToggle} from '@clayui/form';
import {openConfirmModal} from '@liferay/layout-js-components-web';
import {useId} from 'frontend-js-components-web';
import React from 'react';

import FieldPicker from '../../../common/components/forms/FieldPicker';
import HelpFeedback from '../../../common/components/forms/HelpFeedback';
import {config} from '../../config';
import {useSelector, useStateDispatch} from '../../contexts/StateContext';
import selectStructureChildren from '../../selectors/selectStructureChildren';
import selectStructureLocalizedLabel from '../../selectors/selectStructureLocalizedLabel';
import selectStructureSchemaOrgData from '../../selectors/selectStructureSchemaOrgData';
import getOwnFields from '../../utils/getOwnFields';
import {
	getCompatibleMappings,
	getValidMappings,
} from '../../utils/schemaOrgData';
import PropertyMappingPanel from './schema_org/PropertyMappingPanel';

export default function SchemaOrgTab() {
	const dispatch = useStateDispatch();

	const children = useSelector(selectStructureChildren);
	const schemaOrgData = useSelector(selectStructureSchemaOrgData);
	const structureLabel = useSelector(selectStructureLocalizedLabel);

	const enabledHelpTextId = useId();

	const enabled = schemaOrgData?.enabled ?? false;

	const fields = getOwnFields(children);

	const mappings = getValidMappings({
		fields,
		mappings: schemaOrgData?.mappings ?? {},
	});

	const types = config.layoutSEOStructuredDataTypes ?? [];

	const type = types.find(({name}) => name === schemaOrgData?.type);

	const onTypeChange = async (name: string) => {
		const nextType = types.find((type) => type.name === name);

		if (!nextType || nextType === type) {
			return;
		}

		if (Object.keys(mappings).length) {
			const confirmed = await openConfirmModal({
				buttonLabel: Liferay.Language.get('change'),
				center: true,
				status: 'warning',
				text: Liferay.Language.get(
					'the-mappings-of-the-properties-that-also-exist-in-the-new-type-are-kept-and-the-rest-are-discarded'
				),
				title: Liferay.Language.get('change-type'),
			});

			if (!confirmed) {
				return;
			}
		}

		dispatch({
			schemaOrgData: {
				enabled,
				mappings: getCompatibleMappings({
					fields,
					mappings,
					properties: nextType.properties,
				}),
				type: name,
			},
			type: 'set-schema-org-data',
		});
	};

	return (
		<div>
			<ClayForm.Group className="mb-4">
				<ClayToggle
					aria-describedby={enabledHelpTextId}
					label={Liferay.Language.get('enable-schema.org')}
					onToggle={(toggled) =>
						dispatch({
							schemaOrgData: {
								...(schemaOrgData ?? {mappings: {}, type: ''}),
								enabled: toggled,
							},
							type: 'set-schema-org-data',
						})
					}
					toggled={enabled}
				/>

				<ClayForm.FeedbackGroup id={enabledHelpTextId}>
					<HelpFeedback
						feedback={Liferay.Language.get(
							'this-adds-json-ld-to-the-page-head-of-each-entrys-default-display-page.-turn-it-off-if-your-pages-already-add-their-own.-the-mapping-is-kept-for-when-you-turn-it-back-on'
						)}
					/>
				</ClayForm.FeedbackGroup>
			</ClayForm.Group>

			{enabled ? (
				<>
					<FieldPicker
						items={types.map(({name}) => ({
							label: name,
							value: name,
						}))}
						label={Liferay.Language.get('schema.org-type')}
						name="schemaOrgType"
						onSelectionChange={(key: React.Key) =>
							onTypeChange(String(key))
						}
						placeholder={Liferay.Language.get('select-a-type')}
						selectedKey={type?.name ?? ''}
					/>

					{type ? (
						<PropertyMappingPanel
							fields={fields}
							key={type.name}
							mappings={mappings}
							properties={type.properties}
							structureLabel={structureLabel}
						/>
					) : (
						<p className="text-secondary">
							{Liferay.Language.get(
								'no-markup-is-generated-until-a-type-is-chosen'
							)}
						</p>
					)}
				</>
			) : null}
		</div>
	);
}
