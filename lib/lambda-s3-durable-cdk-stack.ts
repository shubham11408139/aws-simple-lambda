import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as s3n from 'aws-cdk-lib/aws-s3-notifications';
import * as sqs from 'aws-cdk-lib/aws-sqs'

export class LambdaS3DurableCdkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    //  S3 Bucket (Durable Layer)
    const bucket = new s3.Bucket(this, 'DurableBucket', {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true
    });

    // Producer Lambda
    const producer = new lambda.Function(this, 'ProducerLambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('lambda/producer'),
      environment: {
        BUCKET_NAME: bucket.bucketName
      }
    });

    // Consumer Lambda
    const consumer = new lambda.Function(this, 'ConsumerLambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('lambda/consumer')
    });

    // Permissions
    bucket.grantPut(producer);
    bucket.grantRead(consumer);

    //  S3 → Lambda Notification
    bucket.addEventNotification(
      s3.EventType.OBJECT_CREATED,
      new s3n.LambdaDestination(consumer),
      { prefix: 'events/', suffix: '.json' }
    );

   
  }
}
