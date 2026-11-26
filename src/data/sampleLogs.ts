import type {
  CloudTrailEvent,
  LogAnalysisResult,
  SecurityFinding,
  Severity,
} from '../types/palisade';

export const SAMPLE_CLOUDTRAIL_EVENTS: CloudTrailEvent[] = [
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE01AUDIT',
      arn: 'arn:aws:iam::482910479312:user/sec-auditor',
      accountId: '482910479312',
      userName: 'sec-auditor',
    },
    eventTime: '2026-04-12T08:02:14Z',
    eventSource: 'signin.amazonaws.com',
    eventName: 'ConsoleLogin',
    awsRegion: 'us-east-1',
    sourceIPAddress: '198.51.100.24',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    requestParameters: null,
    responseElements: { ConsoleLogin: 'Success' },
    additionalEventData: {
      MFAUsed: 'Yes',
      LoginTo: 'https://console.aws.amazon.com/console/home',
    },
    eventID: 'evt-pal-0001',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE01AUDIT',
      arn: 'arn:aws:iam::482910479312:user/sec-auditor',
      accountId: '482910479312',
      userName: 'sec-auditor',
    },
    eventTime: '2026-04-12T08:05:41Z',
    eventSource: 'cloudtrail.amazonaws.com',
    eventName: 'DescribeTrails',
    awsRegion: 'us-east-1',
    sourceIPAddress: '198.51.100.24',
    userAgent: 'aws-cli/2.17.12 Python/3.11.9',
    requestParameters: { includeShadowTrails: true },
    responseElements: null,
    eventID: 'evt-pal-0002',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE02DEV',
      arn: 'arn:aws:iam::482910479312:user/dev-contractor-legacy',
      accountId: '482910479312',
      userName: 'dev-contractor-legacy',
    },
    eventTime: '2026-04-12T09:14:03Z',
    eventSource: 'signin.amazonaws.com',
    eventName: 'ConsoleLogin',
    awsRegion: 'us-east-1',
    sourceIPAddress: '185.220.101.44',
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/128.0',
    requestParameters: null,
    responseElements: { ConsoleLogin: 'Success' },
    additionalEventData: {
      MFAUsed: 'No',
      LoginTo: 'https://console.aws.amazon.com/iam/home',
    },
    eventID: 'evt-pal-0003',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE02DEV',
      arn: 'arn:aws:iam::482910479312:user/dev-contractor-legacy',
      accountId: '482910479312',
      userName: 'dev-contractor-legacy',
    },
    eventTime: '2026-04-12T09:15:18Z',
    eventSource: 'iam.amazonaws.com',
    eventName: 'ListUsers',
    awsRegion: 'us-east-1',
    sourceIPAddress: '185.220.101.44',
    userAgent: 'Boto3/1.34.84 Python/3.11.6',
    requestParameters: null,
    responseElements: null,
    errorCode: 'AccessDenied',
    errorMessage: 'User is not authorized to perform: iam:ListUsers without MFA',
    eventID: 'evt-pal-0004',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE02DEV',
      arn: 'arn:aws:iam::482910479312:user/dev-contractor-legacy',
      accountId: '482910479312',
      userName: 'dev-contractor-legacy',
    },
    eventTime: '2026-04-12T09:16:02Z',
    eventSource: 'iam.amazonaws.com',
    eventName: 'CreateAccessKey',
    awsRegion: 'us-east-1',
    sourceIPAddress: '185.220.101.44',
    userAgent: 'Boto3/1.34.84 Python/3.11.6',
    requestParameters: { userName: 'ci-deploy-bot' },
    responseElements: {
      accessKey: {
        userName: 'ci-deploy-bot',
        accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
        status: 'Active',
      },
    },
    eventID: 'evt-pal-0005',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE03BOT',
      arn: 'arn:aws:iam::482910479312:user/ci-deploy-bot',
      accountId: '482910479312',
      userName: 'ci-deploy-bot',
    },
    eventTime: '2026-04-12T09:18:45Z',
    eventSource: 'iam.amazonaws.com',
    eventName: 'AttachUserPolicy',
    awsRegion: 'us-east-1',
    sourceIPAddress: '185.220.101.44',
    userAgent: 'aws-cli/2.15.30 Python/3.11.6',
    requestParameters: {
      userName: 'ci-deploy-bot',
      policyArn: 'arn:aws:iam::aws:policy/AdministratorAccess',
    },
    responseElements: null,
    eventID: 'evt-pal-0006',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'Root',
      principalId: '482910479312',
      arn: 'arn:aws:iam::482910479312:root',
      accountId: '482910479312',
    },
    eventTime: '2026-04-12T09:21:10Z',
    eventSource: 'signin.amazonaws.com',
    eventName: 'ConsoleLogin',
    awsRegion: 'us-east-1',
    sourceIPAddress: '91.240.118.172',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    requestParameters: null,
    responseElements: { ConsoleLogin: 'Failure' },
    additionalEventData: {
      MFAUsed: 'No',
      LoginTo: 'https://console.aws.amazon.com/console/home',
    },
    errorMessage: 'Failed authentication',
    eventID: 'evt-pal-0007',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE03BOT',
      arn: 'arn:aws:iam::482910479312:user/ci-deploy-bot',
      accountId: '482910479312',
      userName: 'ci-deploy-bot',
    },
    eventTime: '2026-04-12T09:22:39Z',
    eventSource: 'cloudtrail.amazonaws.com',
    eventName: 'StopLogging',
    awsRegion: 'us-east-1',
    sourceIPAddress: '185.220.101.44',
    userAgent: 'aws-cli/2.15.30 Python/3.11.6',
    requestParameters: { name: 'palisade-org-trail' },
    responseElements: null,
    errorCode: 'AccessDenied',
    errorMessage: 'Explicit deny in Palisade cloudtrail protection policy',
    eventID: 'evt-pal-0008',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE03BOT',
      arn: 'arn:aws:iam::482910479312:user/ci-deploy-bot',
      accountId: '482910479312',
      userName: 'ci-deploy-bot',
    },
    eventTime: '2026-04-12T09:24:11Z',
    eventSource: 's3.amazonaws.com',
    eventName: 'ListBuckets',
    awsRegion: 'us-east-1',
    sourceIPAddress: '185.220.101.44',
    userAgent: 'aws-cli/2.15.30 Python/3.11.6',
    requestParameters: null,
    responseElements: null,
    eventID: 'evt-pal-0009',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE03BOT',
      arn: 'arn:aws:iam::482910479312:user/ci-deploy-bot',
      accountId: '482910479312',
      userName: 'ci-deploy-bot',
    },
    eventTime: '2026-04-12T09:25:04Z',
    eventSource: 's3.amazonaws.com',
    eventName: 'DeleteAccountPublicAccessBlock',
    awsRegion: 'us-east-1',
    sourceIPAddress: '185.220.101.44',
    userAgent: 'aws-cli/2.15.30 Python/3.11.6',
    requestParameters: { accountId: '482910479312' },
    responseElements: null,
    errorCode: 'AccessDenied',
    errorMessage: 'Explicit deny in policies/deny_public_s3.json',
    eventID: 'evt-pal-0010',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE03BOT',
      arn: 'arn:aws:iam::482910479312:user/ci-deploy-bot',
      accountId: '482910479312',
      userName: 'ci-deploy-bot',
    },
    eventTime: '2026-04-12T09:25:48Z',
    eventSource: 's3.amazonaws.com',
    eventName: 'PutBucketPolicy',
    awsRegion: 'us-east-1',
    sourceIPAddress: '185.220.101.44',
    userAgent: 'aws-cli/2.15.30 Python/3.11.6',
    requestParameters: {
      bucketName: 'palisade-audit-archive-prod',
      bucketPolicy: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: '*',
            Action: 's3:GetObject',
            Resource: 'arn:aws:s3:::palisade-audit-archive-prod/*',
          },
        ],
      },
    },
    responseElements: null,
    errorCode: 'AccessDenied',
    errorMessage: 'Block Public Access prevented public bucket policy',
    eventID: 'evt-pal-0011',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE03BOT',
      arn: 'arn:aws:iam::482910479312:user/ci-deploy-bot',
      accountId: '482910479312',
      userName: 'ci-deploy-bot',
    },
    eventTime: '2026-04-12T09:28:17Z',
    eventSource: 'ec2.amazonaws.com',
    eventName: 'RunInstances',
    awsRegion: 'eu-west-1',
    sourceIPAddress: '185.220.101.44',
    userAgent: 'Boto3/1.34.84 Python/3.11.6',
    requestParameters: {
      instanceType: 'g5.12xlarge',
      minCount: 4,
      maxCount: 4,
      imageId: 'ami-0c101f26f147fa7fd',
    },
    responseElements: null,
    errorCode: 'Client.UnauthorizedOperation',
    errorMessage: 'You are not authorized to perform this operation in eu-west-1',
    eventID: 'evt-pal-0012',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE03BOT',
      arn: 'arn:aws:iam::482910479312:user/ci-deploy-bot',
      accountId: '482910479312',
      userName: 'ci-deploy-bot',
    },
    eventTime: '2026-04-12T09:29:02Z',
    eventSource: 'ec2.amazonaws.com',
    eventName: 'RunInstances',
    awsRegion: 'us-east-1',
    sourceIPAddress: '185.220.101.44',
    userAgent: 'Boto3/1.34.84 Python/3.11.6',
    requestParameters: {
      instanceType: 'p4d.24xlarge',
      minCount: 2,
      maxCount: 2,
      imageId: 'ami-08a0d1e16fc3f61ea',
    },
    responseElements: {
      instancesSet: { items: [{ instanceId: 'i-0f91a2e4b7c3d8e12' }] },
    },
    eventID: 'evt-pal-0013',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE01AUDIT',
      arn: 'arn:aws:iam::482910479312:user/sec-auditor',
      accountId: '482910479312',
      userName: 'sec-auditor',
    },
    eventTime: '2026-04-12T09:36:11Z',
    eventSource: 'cloudwatch.amazonaws.com',
    eventName: 'DescribeAlarms',
    awsRegion: 'us-east-1',
    sourceIPAddress: '198.51.100.24',
    userAgent: 'aws-cli/2.17.12 Python/3.11.9',
    requestParameters: { alarmNames: ['Palisade-Billing-Threshold-5USD'] },
    responseElements: null,
    eventID: 'evt-pal-0014',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE01AUDIT',
      arn: 'arn:aws:iam::482910479312:user/sec-auditor',
      accountId: '482910479312',
      userName: 'sec-auditor',
    },
    eventTime: '2026-04-12T09:38:20Z',
    eventSource: 'ec2.amazonaws.com',
    eventName: 'TerminateInstances',
    awsRegion: 'us-east-1',
    sourceIPAddress: '198.51.100.24',
    userAgent: 'aws-cli/2.17.12 Python/3.11.9',
    requestParameters: {
      instancesSet: { items: [{ instanceId: 'i-0f91a2e4b7c3d8e12' }] },
    },
    responseElements: {
      instancesSet: { items: [{ currentState: { name: 'shutting-down' } }] },
    },
    eventID: 'evt-pal-0015',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE01AUDIT',
      arn: 'arn:aws:iam::482910479312:user/sec-auditor',
      accountId: '482910479312',
      userName: 'sec-auditor',
    },
    eventTime: '2026-04-12T09:39:05Z',
    eventSource: 'iam.amazonaws.com',
    eventName: 'UpdateAccessKey',
    awsRegion: 'us-east-1',
    sourceIPAddress: '198.51.100.24',
    userAgent: 'aws-cli/2.17.12 Python/3.11.9',
    requestParameters: {
      userName: 'ci-deploy-bot',
      accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
      status: 'Inactive',
    },
    responseElements: null,
    eventID: 'evt-pal-0016',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE01AUDIT',
      arn: 'arn:aws:iam::482910479312:user/sec-auditor',
      accountId: '482910479312',
      userName: 'sec-auditor',
    },
    eventTime: '2026-04-12T09:39:42Z',
    eventSource: 'iam.amazonaws.com',
    eventName: 'DetachUserPolicy',
    awsRegion: 'us-east-1',
    sourceIPAddress: '198.51.100.24',
    userAgent: 'aws-cli/2.17.12 Python/3.11.9',
    requestParameters: {
      userName: 'ci-deploy-bot',
      policyArn: 'arn:aws:iam::aws:policy/AdministratorAccess',
    },
    responseElements: null,
    eventID: 'evt-pal-0017',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE01AUDIT',
      arn: 'arn:aws:iam::482910479312:user/sec-auditor',
      accountId: '482910479312',
      userName: 'sec-auditor',
    },
    eventTime: '2026-04-12T09:41:15Z',
    eventSource: 'iam.amazonaws.com',
    eventName: 'DeleteLoginProfile',
    awsRegion: 'us-east-1',
    sourceIPAddress: '198.51.100.24',
    userAgent: 'aws-cli/2.17.12 Python/3.11.9',
    requestParameters: { userName: 'dev-contractor-legacy' },
    responseElements: null,
    eventID: 'evt-pal-0018',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE01AUDIT',
      arn: 'arn:aws:iam::482910479312:user/sec-auditor',
      accountId: '482910479312',
      userName: 'sec-auditor',
    },
    eventTime: '2026-04-12T09:44:30Z',
    eventSource: 's3.amazonaws.com',
    eventName: 'PutAccountPublicAccessBlock',
    awsRegion: 'us-east-1',
    sourceIPAddress: '198.51.100.24',
    userAgent: 'aws-cli/2.17.12 Python/3.11.9',
    requestParameters: {
      accountId: '482910479312',
      PublicAccessBlockConfiguration: {
        BlockPublicAcls: true,
        IgnorePublicAcls: true,
        BlockPublicPolicy: true,
        RestrictPublicBuckets: true,
      },
    },
    responseElements: null,
    eventID: 'evt-pal-0019',
  },
  {
    eventVersion: '1.09',
    userIdentity: {
      type: 'IAMUser',
      principalId: 'AIDAX4PALISADE01AUDIT',
      arn: 'arn:aws:iam::482910479312:user/sec-auditor',
      accountId: '482910479312',
      userName: 'sec-auditor',
    },
    eventTime: '2026-04-12T09:46:12Z',
    eventSource: 'cloudtrail.amazonaws.com',
    eventName: 'GetTrailStatus',
    awsRegion: 'us-east-1',
    sourceIPAddress: '198.51.100.24',
    userAgent: 'aws-cli/2.17.12 Python/3.11.9',
    requestParameters: { name: 'palisade-org-trail' },
    responseElements: { isLogging: true },
    eventID: 'evt-pal-0020',
  },
];

const SEVERITY_ORDER: Record<Severity, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
  Info: 4,
};

function extractPrincipal(event: CloudTrailEvent): string {
  const id = event.userIdentity || { type: 'Unknown' };
  return id.arn || id.userName || id.principalId || id.type || 'UnknownPrincipal';
}

export function evaluateCloudTrailEvent(event: CloudTrailEvent): SecurityFinding[] {
  const findings: SecurityFinding[] = [];
  const identity = event.userIdentity || { type: '' };
  const identityType = identity.type || '';
  const principal = extractPrincipal(event);
  const reqParams = event.requestParameters || {};
  const additional = event.additionalEventData || {};
  const errorCode = event.errorCode || '';

  // PAL-001: Root account activity
  if (identityType === 'Root') {
    findings.push({
      ruleId: 'PAL-001',
      title: 'AWS Root Account Activity Detected',
      severity: 'Critical',
      mitreTechnique: 'T1078.004',
      cisControl: 'CIS 1.7',
      eventId: event.eventID,
      eventTime: event.eventTime,
      eventSource: event.eventSource,
      eventName: event.eventName,
      principal,
      sourceIp: event.sourceIPAddress,
      awsRegion: event.awsRegion,
      summary: `Root identity executed '${event.eventName}' from ${event.sourceIPAddress}. Routine operations must never invoke root credentials.`,
      recommendedAction:
        'Verify hardware MFA binding on root, revoke active root sessions, delete any root access keys, and migrate task to a least-privilege IAM role.',
      rawEvent: event,
    });
  }

  // PAL-002: Console sign-in without MFA
  if (event.eventName === 'ConsoleLogin' && additional.MFAUsed === 'No') {
    const loginStatus = String(
      (event.responseElements && event.responseElements.ConsoleLogin) || 'Unknown'
    );
    findings.push({
      ruleId: 'PAL-002',
      title: 'AWS Console Login Without MFA',
      severity: identityType === 'Root' ? 'Critical' : 'High',
      mitreTechnique: 'T1078.004',
      cisControl: 'CIS 1.10',
      eventId: event.eventID,
      eventTime: event.eventTime,
      eventSource: event.eventSource,
      eventName: event.eventName,
      principal,
      sourceIp: event.sourceIPAddress,
      awsRegion: event.awsRegion,
      summary: `Console sign-in (${loginStatus}) for ${principal} occurred without MFA from ${event.sourceIPAddress}.`,
      recommendedAction:
        "Enforce IAM policy condition 'aws:MultiFactorAuthPresent: true' and require immediate MFA enrollment before re-enabling console access.",
      rawEvent: event,
    });
  }

  // PAL-003: CloudTrail tampering
  if (event.eventName === 'StopLogging' || event.eventName === 'DeleteTrail') {
    findings.push({
      ruleId: 'PAL-003',
      title: 'CloudTrail Logging Tampering Attempt',
      severity: 'Critical',
      mitreTechnique: 'T1562.008',
      cisControl: 'CIS 3.1',
      eventId: event.eventID,
      eventTime: event.eventTime,
      eventSource: event.eventSource,
      eventName: event.eventName,
      principal,
      sourceIp: event.sourceIPAddress,
      awsRegion: event.awsRegion,
      summary: `Principal ${principal} invoked '${event.eventName}' on trail '${String(
        reqParams.name || 'unspecified'
      )}' (errorCode: ${errorCode || 'None'}).`,
      recommendedAction:
        "Re-enable multi-region CloudTrail immediately via 'aws cloudtrail start-logging', verify log file validation, and restrict trail edits via IAM Deny.",
      rawEvent: event,
    });
  }

  // PAL-004: Public S3 exposure attempt
  if (
    ['PutBucketPolicy', 'PutBucketAcl', 'DeleteAccountPublicAccessBlock', 'DeletePublicAccessBlock'].includes(
      event.eventName
    )
  ) {
    const serialized = JSON.stringify(reqParams);
    const isPublicAttempt =
      serialized.replace(/\s+/g, '').includes('"Principal":"*"') ||
      serialized.includes('AllUsers') ||
      serialized.includes('public-read') ||
      event.eventName === 'DeleteAccountPublicAccessBlock' ||
      event.eventName === 'DeletePublicAccessBlock';

    if (isPublicAttempt) {
      const bucket = String(reqParams.bucketName || 'account-level');
      findings.push({
        ruleId: 'PAL-004',
        title: 'Public S3 Bucket Exposure Attempt',
        severity: 'Critical',
        mitreTechnique: 'T1530',
        cisControl: 'CIS 2.1.4',
        eventId: event.eventID,
        eventTime: event.eventTime,
        eventSource: event.eventSource,
        eventName: event.eventName,
        principal,
        sourceIp: event.sourceIPAddress,
        awsRegion: event.awsRegion,
        summary: `Principal ${principal} attempted '${event.eventName}' targeting S3 resource '${bucket}' (errorCode: ${errorCode || 'None'}).`,
        recommendedAction:
          'Verify Account-Level S3 Block Public Access (all 4 flags enabled) and ensure policies/deny_public_s3.json is attached.',
        rawEvent: event,
      });
    }
  }

  // PAL-005: IAM credential creation / privilege escalation
  if (
    ['CreateAccessKey', 'AttachUserPolicy', 'PutUserPolicy', 'CreateLoginProfile', 'AddUserToGroup'].includes(
      event.eventName
    )
  ) {
    const targetUser = String(reqParams.userName || 'unspecified');
    const policyArn = String(reqParams.policyArn || '');
    const isAdmin = policyArn.includes('AdministratorAccess') || event.eventName === 'CreateAccessKey';
    findings.push({
      ruleId: 'PAL-005',
      title: 'IAM Credential Creation or Privilege Escalation',
      severity: isAdmin ? 'High' : 'Medium',
      mitreTechnique: 'T1098.001',
      cisControl: 'CIS 1.16',
      eventId: event.eventID,
      eventTime: event.eventTime,
      eventSource: event.eventSource,
      eventName: event.eventName,
      principal,
      sourceIp: event.sourceIPAddress,
      awsRegion: event.awsRegion,
      summary: `${principal} executed '${event.eventName}' targeting user '${targetUser}'${
        policyArn ? ` with policy '${policyArn}'` : ''
      }.`,
      recommendedAction:
        'Deactivate and delete unauthorized IAM access keys, detach over-permissive managed policies, and rotate compromised credentials.',
      rawEvent: event,
    });
  }

  // PAL-006: Unauthorized API reconnaissance / guardrail hit
  if (['AccessDenied', 'UnauthorizedOperation', 'Client.UnauthorizedOperation'].includes(errorCode)) {
    findings.push({
      ruleId: 'PAL-006',
      title: 'Unauthorized API Call / Guardrail Enforcement',
      severity: 'Medium',
      mitreTechnique: 'T1580',
      cisControl: 'CIS 3.1',
      eventId: event.eventID,
      eventTime: event.eventTime,
      eventSource: event.eventSource,
      eventName: event.eventName,
      principal,
      sourceIp: event.sourceIPAddress,
      awsRegion: event.awsRegion,
      summary: `Call '${event.eventName}' by ${principal} from ${event.sourceIPAddress} was blocked with '${errorCode}'.`,
      recommendedAction:
        'Correlate failed calls by source IP to confirm whether defensive policies blocked adversary actions or misconfigured automation.',
      rawEvent: event,
    });
  }

  // PAL-007: High-cost EC2 instance launch anomaly
  if (event.eventName === 'RunInstances') {
    const instanceType = String(reqParams.instanceType || '');
    if (['p4', 'p3', 'g5', 'g4', 'c6i.8xlarge', 'm6i.8xlarge'].some((p) => instanceType.startsWith(p))) {
      findings.push({
        ruleId: 'PAL-007',
        title: 'Anomalous High-Cost EC2 Instance Launch',
        severity: 'High',
        mitreTechnique: 'T1496',
        cisControl: 'Billing Guardrail',
        eventId: event.eventID,
        eventTime: event.eventTime,
        eventSource: event.eventSource,
        eventName: event.eventName,
        principal,
        sourceIp: event.sourceIPAddress,
        awsRegion: event.awsRegion,
        summary: `${principal} requested high-cost instance family '${instanceType}' in ${event.awsRegion} (errorCode: ${errorCode || 'None'}).`,
        recommendedAction:
          'Terminate unauthorized EC2 instances immediately, inspect CloudWatch Billing Alarms, and restrict EC2 instance families via IAM condition.',
        rawEvent: event,
      });
    }
  }

  return findings;
}

export function analyzeCloudTrailLogs(events: CloudTrailEvent[]): LogAnalysisResult {
  const findings: SecurityFinding[] = [];
  for (const event of events) {
    findings.push(...evaluateCloudTrailEvent(event));
  }

  findings.sort((a, b) => {
    const sevDiff = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
    if (sevDiff !== 0) return sevDiff;
    return a.eventTime.localeCompare(b.eventTime);
  });

  const severityBreakdown: Record<Severity, number> = {
    Critical: 0,
    High: 0,
    Medium: 0,
    Low: 0,
    Info: 0,
  };
  const ipMap = new Map<string, number>();
  const principalMap = new Map<string, number>();
  const mitreSet = new Set<string>();

  for (const f of findings) {
    severityBreakdown[f.severity] += 1;
    ipMap.set(f.sourceIp, (ipMap.get(f.sourceIp) || 0) + 1);
    principalMap.set(f.principal, (principalMap.get(f.principal) || 0) + 1);
    mitreSet.add(f.mitreTechnique);
  }

  const timestamps = events
    .map((e) => e.eventTime)
    .filter(Boolean)
    .sort();
  const uniqueIps = new Set(events.map((e) => e.sourceIPAddress).filter(Boolean));

  return {
    generatedAtUtc: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    totalEventsAnalyzed: events.length,
    totalFindings: findings.length,
    timeWindowStart: timestamps[0] || 'N/A',
    timeWindowEnd: timestamps[timestamps.length - 1] || 'N/A',
    uniqueSourceIps: uniqueIps.size,
    severityBreakdown,
    mitreTechniques: Array.from(mitreSet).sort(),
    topSourceIps: Array.from(ipMap.entries())
      .map(([ip, count]) => ({ ip, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    affectedPrincipals: Array.from(principalMap.entries())
      .map(([principal, count]) => ({ principal, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    findings,
  };
}

export function parseUploadedCloudTrailText(raw: string): CloudTrailEvent[] {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error('Log input is empty.');
  }
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === 'object' && Array.isArray(parsed.Records)) {
      return parsed.Records as CloudTrailEvent[];
    }
    if (Array.isArray(parsed)) {
      return parsed as CloudTrailEvent[];
    }
    throw new Error('JSON must be an array of events or contain a top-level "Records" array.');
  } catch {
    // Fallback to JSONL (newline-delimited JSON)
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const events: CloudTrailEvent[] = [];
    for (let i = 0; i < lines.length; i++) {
      try {
        events.push(JSON.parse(lines[i]) as CloudTrailEvent);
      } catch {
        throw new Error(`Invalid JSON syntax on line ${i + 1}. Expected CloudTrail JSON or JSONL.`);
      }
    }
    if (events.length === 0) {
      throw new Error('No CloudTrail events found in input.');
    }
    return events;
  }
}
