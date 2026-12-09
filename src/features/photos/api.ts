import { CAREER_PILOT, api } from '@/shared/api/http';

const toForm = (photo: Blob) => {
  const form = new FormData();
  form.append('file', photo, photo.type === 'image/webp' ? 'photo.webp' : 'photo.jpg');
  return form;
};

export const photoApi = {
  setMine: (photo: Blob) => api.upload<void>(`${CAREER_PILOT}/my-account/photo`, toForm(photo)),
  removeMine: () => api.delete(`${CAREER_PILOT}/my-account/photo`),
  setCompany: (tenantId: string, photo: Blob) =>
    api.upload<void>(`${CAREER_PILOT}/company/photo`, toForm(photo), { tenantId }),
  removeCompany: (tenantId: string) => api.delete(`${CAREER_PILOT}/company/photo`, { tenantId }),
  removeUserAsAdmin: (userId: string) => api.delete(`${CAREER_PILOT}/platform/users/${userId}/photo`),
  removeCompanyAsAdmin: (tenantId: string) =>
    api.delete(`${CAREER_PILOT}/platform/companies/${tenantId}/photo`),
};
