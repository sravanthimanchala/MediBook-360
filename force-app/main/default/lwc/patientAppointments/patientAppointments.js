import { LightningElement, api, wire, track } from 'lwc';
import getAppointments from '@salesforce/apex/AppointmentController.getAppointmentsByPatient';
import cancelAppointment from '@salesforce/apex/AppointmentController.cancelAppointment';
import { refreshApex } from '@salesforce/apex';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class PatientAppointments extends LightningElement {
    @api recordId;
    @track appointments = [];
    @track error;
    @track isLoading = true;
    wiredResult;

    @wire(getAppointments, { patientId: '$recordId' })
    wiredAppointments(result) {
        this.wiredResult = result;
        this.isLoading = false;
        if (result.data) {
            this.appointments = result.data;
            this.error = undefined;
        } else if (result.error) {
            this.error = 'Error loading appointments';
            this.appointments = [];
        }
    }

    get hasAppointments() {
        return this.appointments && this.appointments.length > 0;
    }

    get isEmpty() {
        return !this.isLoading && !this.hasAppointments && !this.error;
    }

    async handleCancel(event) {
        const appointmentId = event.target.dataset.id;
        try {
            await cancelAppointment({ appointmentId: appointmentId });
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'Appointment Cancelled',
                    variant: 'success'
                })
            );
            await refreshApex(this.wiredResult);
        } catch (error) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Failed to cancel',
                    variant: 'error'
                })
            );
        }
    }
}