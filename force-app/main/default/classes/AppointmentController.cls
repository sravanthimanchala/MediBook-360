public with sharing class AppointmentController {

    @AuraEnabled(cacheable=true)
    public static List<Appointment__c> getAppointmentsByPatient(Id patientId) {
        if (patientId == null) {
            return new List<Appointment__c>();
        }
        return [
            SELECT Id, Name, Doctor__r.Name, Appointment_Date__c,
                   Consultation_Fee__c, Status__c
            FROM Appointment__c
            WHERE Patient__c = :patientId
            ORDER BY Appointment_Date__c DESC
        ];
    }

    @AuraEnabled
    public static void cancelAppointment(Id appointmentId) {
        Appointment__c apt = [
            SELECT Id, Status__c
            FROM Appointment__c
            WHERE Id = :appointmentId
            LIMIT 1
        ];
        apt.Status__c = 'Cancelled';
        update apt;
    }
}